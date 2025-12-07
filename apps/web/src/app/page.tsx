import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Zhero</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Countdown to Your Moment
        </p>
      </div>

      <div className="flex gap-4">
        <Link href="/login">
          <Button>Login</Button>
        </Link>
        <Link href="/register">
          <Button variant="outline">Sign Up</Button>
        </Link>
      </div>
    </main>
  );
}
