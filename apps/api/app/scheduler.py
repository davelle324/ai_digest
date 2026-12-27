import logging
from datetime import datetime, timedelta, timezone

from apscheduler.schedulers.asyncio import AsyncIOScheduler

from app.db import SessionLocal
from app.fetcher import fetch_all_sources
from app.summarizer import summarize

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def _scheduled_fetch() -> None:
    db = SessionLocal()
    try:
        count = await fetch_all_sources(db)
        logger.info("Scheduled fetch complete: %d new articles", count)
    except Exception as exc:
        logger.error("Scheduled fetch failed: %s", exc)
    finally:
        db.close()


async def _scheduled_summarize() -> None:
    from app.models import Article

    db = SessionLocal()
    try:
        articles = (
            db.query(Article)
            .filter(Article.summary.is_(None))
            .filter(Article.excerpt.isnot(None))
            .limit(20)
            .all()
        )
        for article in articles:
            summary = await summarize(article.excerpt or "")
            if summary:
                article.summary = summary
                db.commit()
        logger.info("Scheduled summarize: processed %d articles", len(articles))
    except Exception as exc:
        logger.error("Scheduled summarize failed: %s", exc)
    finally:
        db.close()


async def _scheduled_prune() -> None:
    from app.models import Article

    db = SessionLocal()
    try:
        cutoff = datetime.now(timezone.utc) - timedelta(days=30)
        deleted = db.query(Article).filter(Article.fetched_at < cutoff).delete()
        db.commit()
        logger.info("Pruned %d articles older than 30 days", deleted)
    except Exception as exc:
        logger.error("Prune failed: %s", exc)
        db.rollback()
    finally:
        db.close()


async def _scheduled_daily_digest() -> None:
    from app.digest import run_daily_digest

    db = SessionLocal()
    try:
        await run_daily_digest(db)
    except Exception as exc:
        logger.error("Daily digest failed: %s", exc)
    finally:
        db.close()


async def _scheduled_weekly_digest() -> None:
    from app.digest import run_weekly_digest

    db = SessionLocal()
    try:
        await run_weekly_digest(db)
    except Exception as exc:
        logger.error("Weekly digest failed: %s", exc)
    finally:
        db.close()


def setup_scheduler(app) -> None:  # noqa: ANN001
    """Register all scheduled jobs on the APScheduler instance."""
    tz = "America/New_York"

    # Prune articles older than 30 days at 5:00 AM ET
    scheduler.add_job(
        _scheduled_prune,
        trigger="cron",
        hour=5,
        minute=0,
        timezone=tz,
        id="prune_articles",
        replace_existing=True,
    )

    # Fetch news once daily at 6:00 AM ET
    scheduler.add_job(
        _scheduled_fetch,
        trigger="cron",
        hour=6,
        minute=0,
        timezone=tz,
        id="fetch_news",
        replace_existing=True,
    )

    # Summarize at 7:50 AM ET, right before the digest
    scheduler.add_job(
        _scheduled_summarize,
        trigger="cron",
        hour=7,
        minute=50,
        timezone=tz,
        id="summarize_articles",
        replace_existing=True,
    )

    # Daily digest at 8:00 AM ET
    scheduler.add_job(
        _scheduled_daily_digest,
        trigger="cron",
        hour=8,
        minute=0,
        timezone=tz,
        id="daily_digest",
        replace_existing=True,
    )

    # Weekly digest on Monday at 8:00 AM ET
    scheduler.add_job(
        _scheduled_weekly_digest,
        trigger="cron",
        day_of_week="mon",
        hour=8,
        minute=0,
        timezone=tz,
        id="weekly_digest",
        replace_existing=True,
    )

    logger.info("Scheduler jobs registered")
