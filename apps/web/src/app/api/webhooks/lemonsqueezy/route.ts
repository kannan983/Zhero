import { NextRequest, NextResponse } from 'next/server';
import { db } from '@zhero/database';
import { webhookEvents, users } from '@zhero/database';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';

const LEMONSQUEEZY_WEBHOOK_SECRET = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || '';

/**
 * Verify the webhook signature from LemonSqueezy
 */
function verifyWebhookSignature(body: string, signature: string): boolean {
  if (!LEMONSQUEEZY_WEBHOOK_SECRET) {
    console.warn('LEMONSQUEEZY_WEBHOOK_SECRET not configured');
    return false;
  }

  const hmac = crypto.createHmac('sha256', LEMONSQUEEZY_WEBHOOK_SECRET);
  hmac.update(body);
  const calculated = hmac.digest('hex');

  return crypto.timingSafeEqual(Buffer.from(calculated), Buffer.from(signature));
}

/**
 * Extract customer email from LemonSqueezy webhook payload
 */
function getCustomerEmailFromPayload(data: any): string | null {
  // LemonSqueezy webhook structure varies by event type
  // subscription_* events have attributes.customer_email
  if (data.attributes?.customer_email) {
    return data.attributes.customer_email;
  }
  if (data.attributes?.email) {
    return data.attributes.email;
  }
  return null;
}

/**
 * Handle subscription_created event - grant PREMIUM plan
 */
async function handleSubscriptionCreated(payload: any): Promise<void> {
  const email = getCustomerEmailFromPayload(payload.data);
  if (!email) {
    console.warn('No email found in subscription_created payload');
    return;
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (!user) {
    console.warn(`User not found for email: ${email}`);
    return;
  }

  // Update user to PREMIUM plan
  const expiresAt = payload.data.attributes?.renews_at
    ? new Date(payload.data.attributes.renews_at)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days default

  await db
    .update(users)
    .set({
      plan: 'PREMIUM',
      planExpiresAt: expiresAt,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  console.log(`Granted PREMIUM to user ${user.id}`);
}

/**
 * Handle subscription_updated event - update plan expiry
 */
async function handleSubscriptionUpdated(payload: any): Promise<void> {
  const email = getCustomerEmailFromPayload(payload.data);
  if (!email) {
    console.warn('No email found in subscription_updated payload');
    return;
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (!user) {
    console.warn(`User not found for email: ${email}`);
    return;
  }

  const expiresAt = payload.data.attributes?.renews_at
    ? new Date(payload.data.attributes.renews_at)
    : new Date();

  await db
    .update(users)
    .set({
      planExpiresAt: expiresAt,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  console.log(`Updated subscription for user ${user.id}`);
}

/**
 * Handle subscription_cancelled event - revert to FREE plan
 */
async function handleSubscriptionCancelled(payload: any): Promise<void> {
  const email = getCustomerEmailFromPayload(payload.data);
  if (!email) {
    console.warn('No email found in subscription_cancelled payload');
    return;
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (!user) {
    console.warn(`User not found for email: ${email}`);
    return;
  }

  await db
    .update(users)
    .set({
      plan: 'FREE',
      planExpiresAt: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  console.log(`Reverted user ${user.id} to FREE plan`);
}

/**
 * Process the webhook event
 */
async function processWebhookEvent(eventType: string, payload: any): Promise<void> {
  switch (eventType) {
    case 'subscription_created':
      await handleSubscriptionCreated(payload);
      break;
    case 'subscription_updated':
      await handleSubscriptionUpdated(payload);
      break;
    case 'subscription_cancelled':
      await handleSubscriptionCancelled(payload);
      break;
    case 'subscription_payment_success':
      console.log('Payment successful for subscription');
      break;
    case 'subscription_payment_failed':
      console.error('Payment failed for subscription');
      break;
    case 'subscription_payment_refunded':
      console.log('Payment refunded for subscription');
      break;
    default:
      console.log(`Unknown event type: ${eventType}`);
  }
}

/**
 * POST /api/webhooks/lemonsqueezy
 * Handle incoming LemonSqueezy webhook events
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-signature') || '';

    // Verify webhook signature
    if (!verifyWebhookSignature(body, signature)) {
      console.warn('Invalid webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const payload = JSON.parse(body);
    const eventType = payload.meta?.event_name || '';

    if (!eventType) {
      console.warn('No event type in webhook payload');
      return NextResponse.json({ error: 'Missing event type' }, { status: 400 });
    }

    // Store webhook event in database
    await db.insert(webhookEvents).values({
      provider: 'lemonsqueezy',
      eventType,
      payload: payload,
      processed: false,
    });

    // Process the webhook event
    try {
      await processWebhookEvent(eventType, payload);

      // Mark as processed
      const event = await db.query.webhookEvents.findFirst({
        where: (webhookEvents, { eq }) => eq(webhookEvents.provider, 'lemonsqueezy'),
        orderBy: (webhookEvents, { desc }) => [desc(webhookEvents.createdAt)],
      });

      if (event) {
        await db
          .update(webhookEvents)
          .set({
            processed: true,
            processedAt: new Date(),
          })
          .where(eq(webhookEvents.id, event.id));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error processing webhook:', errorMessage);

      // Update webhook event with error
      const event = await db.query.webhookEvents.findFirst({
        where: (webhookEvents, { eq }) => eq(webhookEvents.provider, 'lemonsqueezy'),
        orderBy: (webhookEvents, { desc }) => [desc(webhookEvents.createdAt)],
      });

      if (event) {
        await db
          .update(webhookEvents)
          .set({
            processed: true,
            processedAt: new Date(),
            error: errorMessage,
          })
          .where(eq(webhookEvents.id, event.id));
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
