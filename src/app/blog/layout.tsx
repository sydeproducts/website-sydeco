import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Blog | Sydeco',
    description: 'Insights, tips, and latest trends in technology, cybersecurity, and digital transformation.',
};


export default function BlogLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}