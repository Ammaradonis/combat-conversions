import { Card, CardContent, CardHeader, CardTitle, Container, Section } from "@cc/ui";

export default function BillingPage() {
  return (
    <main>
      <Section>
        <Container className="max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>Billing portal</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-6 text-muted">
              Stripe Customer Portal opens here for leads with a Stripe customer ID. Checkout and webhook signature verification are implemented server-side so card data never touches Combat Conversions.
            </CardContent>
          </Card>
        </Container>
      </Section>
    </main>
  );
}
