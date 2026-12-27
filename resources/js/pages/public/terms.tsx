import LegalPage from '@/components/legal-page';

export default function Terms({ email }: { email: string }) {
    return (
        <LegalPage
            title="Terms and conditions"
            sections={[
                {
                    heading: 'What we do',
                    text: [
                        'Coach Hire Hub lets you ask for coach and minibus quotes in one place. We pass your journey to operators, and they send their quotes through this website.',
                        'Asking for quotes is free and does not commit you to a booking.',
                    ],
                },
                {
                    heading: 'Your journey details',
                    text: [
                        'Quotes are based on what you tell us, so please make sure the addresses, dates, times, passenger numbers and luggage are correct. If they change, tell us as soon as you can, as the price may change too.',
                    ],
                },
                {
                    heading: 'Quotes and bookings',
                    text: [
                        'All quotes include a driver.',
                        'When you accept a quote, we ask the operator to confirm. Your booking is confirmed only when the operator has confirmed it and we have told you so.',
                        'If a deposit is needed, we will tell you the amount before you pay.',
                    ],
                },
                {
                    heading: 'Changes and cancellations',
                    text: [
                        `To change or cancel a booking, email ${email} as soon as possible. We will tell you about any cost before you decide.`,
                    ],
                },
                {
                    heading: 'Operators',
                    text: [
                        'Operators must give us correct company, licence and insurance details and keep them up to date. We check these before approving an operator.',
                        'Operators must not try to get a customer’s contact details through a quote or a note.',
                    ],
                },
                {
                    heading: 'Your rights',
                    text: [
                        'Nothing in these terms takes away the rights you have by law as a consumer.',
                        `Questions? Email ${email}.`,
                    ],
                },
            ]}
        />
    );
}
