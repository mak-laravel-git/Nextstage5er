import LegalPage from '@/components/legal-page';

export default function Privacy({ email }: { email: string }) {
    return (
        <LegalPage
            title="Privacy"
            sections={[
                {
                    heading: 'What we collect',
                    text: [
                        'Customers: your name, email address, phone number if you give one, and the details of your journey.',
                        'Operators: your company and contact details, and the documents you upload, such as licence, insurance and bank details.',
                    ],
                },
                {
                    heading: 'Why we use it',
                    text: [
                        'We use customer details to get quotes, arrange the booking and send you messages about it. We use operator details to check and approve companies, send them jobs and pay them.',
                        `We may email you occasional offers unless you tell us not to on the quote form. To stop them at any time, email ${email}.`,
                        'We do not sell your details.',
                    ],
                },
                {
                    heading: 'Who sees it',
                    text: [
                        'Operators see your journey, but not your name, email address or phone number until a deposit has been paid.',
                        'Companies that help us run the website handle some details for us: our hosting and email provider, Google to look up postcodes, and Twilio to send text messages.',
                    ],
                },
                {
                    heading: 'How long we keep it',
                    text: [
                        'We keep your details for as long as we need them for your booking, and for as long as the law asks us to keep business records.',
                    ],
                },
                {
                    heading: 'Cookies',
                    text: [
                        'We only use cookies the website needs to work, such as keeping you logged in and remembering light or dark mode.',
                    ],
                },
                {
                    heading: 'Your rights',
                    text: [
                        `You can ask to see, correct or delete the details we hold about you. Email ${email}.`,
                        'If you are not happy with our answer, you can complain to the Information Commissioner’s Office at ico.org.uk.',
                    ],
                },
            ]}
        />
    );
}
