import type { Meta, StoryObj } from "@storybook/react";

import { BookingCalendar, Comparator } from "../index";

const meta = {
  title: "Design System/Phase Targets",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const beforeHtml = `<html><body style="margin:0;font-family:Arial;background:#f5f5f5;color:#111"><main style="padding:32px"><h1>Old Academy Site</h1><p>Static hero, buried CTA, slow visual hierarchy.</p><button>Contact</button></main></body></html>`;
const afterHtml = `<html><body style="margin:0;font-family:Arial;background:#fafaf7;color:#0e0e10"><main style="padding:32px"><h1>New Academy Site</h1><p>Clear trial offer, fast booking path, measurable trust signals.</p><button style="background:#1a57ff;color:white;border:0;padding:12px 18px;border-radius:8px">Book trial</button></main></body></html>`;

export const Booking: Story = {
  render: () => <BookingCalendar />,
};

export const LiveComparator: Story = {
  render: () => <Comparator beforeHtml={beforeHtml} afterHtml={afterHtml} />,
};
