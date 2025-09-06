import Link from "next/link";
import { Button } from "@/components/ui/button";
import TryFreeForm from "@/components/try-free-form";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          AdLaunch.ai
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Launch fully automated, AI-optimized ad campaigns in 3 clicks.
          <br />
          You handle the business. We&apos;ll handle your next 1,000 customers.
        </p>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/pricing">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started - $199
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Sign In
              </Button>
            </Link>
          </div>
          <div className="mt-8">
            <TryFreeForm />
          </div>
          <div className="flex justify-center gap-6 text-sm">
            <Link href="/internal" className="text-blue-600 hover:underline">
              Internal Tool
            </Link>
            <Link href="/admin" className="text-blue-600 hover:underline">
              Admin
            </Link>
            <Link href="/signup" className="text-blue-600 hover:underline">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
