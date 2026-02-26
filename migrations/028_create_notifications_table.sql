-- Create notifications table for SMS alerts
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) NOT NULL,
    template TEXT NOT NULL,
    variables JSONB DEFAULT '{}'::jsonb,
    body TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    provider_message_id VARCHAR(255),
    attempts INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    delivered_at TIMESTAMPTZ
);

-- Track records that still need processing or retry
CREATE INDEX IF NOT EXISTS idx_notifications_status_attempts
    ON notifications (status, attempts);

-- Quickly resolve updates by provider message id
CREATE INDEX IF NOT EXISTS idx_notifications_provider_message_id
    ON notifications (provider_message_id);


