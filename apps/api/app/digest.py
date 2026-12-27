import html
import logging
import os
from collections import defaultdict
from datetime import datetime, timedelta, timezone

import resend
from sqlalchemy.orm import Session

from app.models import Article, DigestLog, Subscriber

DAILY_DIGEST_LIMIT = 15
WEEKLY_DIGEST_LIMIT = 30


def _round_robin_cap(articles: list[Article], limit: int) -> list[Article]:
    """Interleave articles by source (round-robin) up to `limit`."""
    by_source: dict[int, list[Article]] = defaultdict(list)
    for a in sorted(articles, key=lambda x: x.fetched_at, reverse=True):
        by_source[a.source_id].append(a)
    queues = list(by_source.values())
    result: list[Article] = []
    i = 0
    while len(result) < limit:
        queues = [q for q in queues if q]
        if not queues:
            break
        result.append(queues[i % len(queues)].pop(0))
        i += 1
    return result

logger = logging.getLogger(__name__)


def mask_email(email: str) -> str:
    local, _, domain = email.partition("@")
    return f"{local[:2]}***@{domain}"

RESEND_API_KEY = os.getenv("RESEND_API_KEY", "")
RESEND_FROM = os.getenv("RESEND_FROM", "digest@yourdomain.com")
SITE_URL = os.getenv("SITE_URL", "http://localhost:3000")


def build_transactional_email(heading: str, body_html: str, cta_url: str, cta_text: str) -> str:
    """Branded single-action email (confirmation, unsubscribe request, etc.)."""
    safe_heading = html.escape(heading)
    safe_cta_url = html.escape(cta_url, quote=True)
    safe_cta_text = html.escape(cta_text)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{safe_heading}</title>
</head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f9f9f9;margin:0;padding:0;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 20px;">
        <table width="600" cellpadding="0" cellspacing="0"
               style="background:#ffffff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.08);overflow:hidden;">
          <tr>
            <td style="background:#111827;padding:32px 40px;">
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;">AI Digest</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 40px;">
              <p style="margin:0 0 16px;font-size:18px;font-weight:600;color:#111;">{safe_heading}</p>
              {body_html}
              <p style="margin:24px 0 0;">
                <a href="{safe_cta_url}"
                   style="display:inline-block;padding:12px 24px;background:#4f46e5;
                          color:#ffffff;text-decoration:none;border-radius:6px;
                          font-weight:600;font-size:15px;">
                  {safe_cta_text}
                </a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 40px;background:#f3f4f6;font-size:13px;color:#6b7280;text-align:center;">
              AI Digest &middot;
              <a href="{html.escape(SITE_URL, quote=True)}" style="color:#6b7280;">Visit site</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def build_html_email(articles: list[Article], period: str, total_available: int = 0) -> str:
    """Build an HTML email for the digest."""
    header = f"AI Digest — {period}"

    article_rows = []
    for article in articles:
        content = html.escape(article.summary or article.excerpt or "")
        source_name = html.escape(article.source.name if article.source else "Unknown")
        safe_url = html.escape(article.url, quote=True)
        safe_title = html.escape(article.title)
        article_rows.append(
            f"""
            <div style="margin-bottom: 28px;">
              <h2 style="margin: 0 0 4px;">
                <a href="{safe_url}" style="color: #1a73e8; text-decoration: none;">
                  {safe_title}
                </a>
              </h2>
              <p style="margin: 0 0 8px; font-size: 13px; color: #666;">
                {source_name}
              </p>
              <p style="margin: 0; font-size: 15px; color: #333; line-height: 1.6;">
                {content}
              </p>
              <hr style="margin-top: 24px; border: none; border-top: 1px solid #eee;" />
            </div>
            """
        )

    articles_html = "\n".join(article_rows)

    shown = len(articles)
    view_all_html = ""
    if total_available > shown:
        safe_site = html.escape(SITE_URL, quote=True)
        view_all_html = f"""
            <div style="margin-top: 8px; padding: 20px 24px; background: #f3f4f6; border-radius: 6px; text-align: center;">
              <p style="margin: 0 0 8px; font-size: 14px; color: #6b7280;">
                Showing {shown} of {total_available} stories.
              </p>
              <a href="{safe_site}" style="color: #4f46e5; font-weight: 600; font-size: 14px; text-decoration: none;">
                Read all on Today in AI &rarr;
              </a>
            </div>
        """

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{header}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
             background: #f9f9f9; margin: 0; padding: 0;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table width="600" cellpadding="0" cellspacing="0"
               style="background: #ffffff; border-radius: 8px;
                      box-shadow: 0 2px 8px rgba(0,0,0,0.08); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: #111827; padding: 32px 40px;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 700;">
                {header}
              </h1>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding: 32px 40px;">
              {articles_html}
              {view_all_html}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f3f4f6;
                       font-size: 13px; color: #6b7280; text-align: center;">
              You are receiving this because you subscribed to AI Digest.<br />
              <a href="{SITE_URL}/unsubscribe/{{token}}"
                 style="color: #6b7280;">Unsubscribe</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


async def send_digest(
    subscriber: Subscriber,
    articles: list[Article],
    db: Session,
    total_available: int = 0,
) -> None:
    """Send a digest email to the subscriber and log the result."""
    period = subscriber.cadence.capitalize()
    html = build_html_email(articles, period, total_available=total_available)
    # Inject the subscriber's confirmation token as the unsubscribe token
    html = html.replace("{token}", subscriber.confirmation_token)

    status = "failed"
    error_msg = None

    if not RESEND_API_KEY:
        logger.warning("RESEND_API_KEY not set — skipping email send for %s", mask_email(subscriber.email))
        status = "failed"
        error_msg = "RESEND_API_KEY not configured"
    else:
        resend.api_key = RESEND_API_KEY
        try:
            resend.Emails.send(
                {
                    "from": RESEND_FROM,
                    "to": subscriber.email,
                    "subject": f"AI Digest — {period} Update",
                    "html": html,
                }
            )
            status = "sent"
        except Exception as exc:
            logger.error("Failed to send digest to %s: %s", mask_email(subscriber.email), exc)
            error_msg = str(exc)

    log = DigestLog(
        subscriber_id=subscriber.id,
        article_count=len(articles),
        status=status,
        error=error_msg,
    )
    db.add(log)
    db.commit()


async def run_daily_digest(db: Session) -> None:
    """Send daily digest to all eligible subscribers."""
    cutoff = datetime.now(timezone.utc) - timedelta(hours=24)
    all_articles = (
        db.query(Article)
        .filter(Article.fetched_at >= cutoff)
        .filter((Article.summary.isnot(None)) | (Article.excerpt.isnot(None)))
        .all()
    )

    if not all_articles:
        logger.info("Daily digest: no articles to send")
        return

    total = len(all_articles)
    articles = _round_robin_cap(all_articles, DAILY_DIGEST_LIMIT)

    subscribers = (
        db.query(Subscriber)
        .filter(Subscriber.cadence == "daily")
        .filter(Subscriber.confirmed.is_(True))
        .filter(Subscriber.unsubscribed_at.is_(None))
        .all()
    )

    logger.info(
        "Daily digest: sending %d of %d articles to %d subscribers",
        len(articles),
        total,
        len(subscribers),
    )
    for subscriber in subscribers:
        await send_digest(subscriber, articles, db, total_available=total)


async def run_weekly_digest(db: Session) -> None:
    """Send weekly digest to all eligible subscribers."""
    cutoff = datetime.now(timezone.utc) - timedelta(days=7)
    all_articles = (
        db.query(Article)
        .filter(Article.fetched_at >= cutoff)
        .filter((Article.summary.isnot(None)) | (Article.excerpt.isnot(None)))
        .all()
    )

    if not all_articles:
        logger.info("Weekly digest: no articles to send")
        return

    total = len(all_articles)
    articles = _round_robin_cap(all_articles, WEEKLY_DIGEST_LIMIT)

    subscribers = (
        db.query(Subscriber)
        .filter(Subscriber.cadence == "weekly")
        .filter(Subscriber.confirmed.is_(True))
        .filter(Subscriber.unsubscribed_at.is_(None))
        .all()
    )

    logger.info(
        "Weekly digest: sending %d of %d articles to %d subscribers",
        len(articles),
        total,
        len(subscribers),
    )
    for subscriber in subscribers:
        await send_digest(subscriber, articles, db, total_available=total)
