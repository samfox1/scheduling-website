import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, Shield, Users } from "lucide-react";

const features = [
  {
    icon: Calendar,
    title: "Easy Scheduling",
    description:
      "Browse available time slots and book appointments in just a few clicks.",
  },
  {
    icon: Clock,
    title: "Real-Time Availability",
    description:
      "See up-to-date availability with automatic conflict detection.",
  },
  {
    icon: Users,
    title: "Multi-Staff Support",
    description:
      "Each staff member manages their own schedule and availability windows.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description:
      "Enterprise-grade security with encrypted data and role-based access control.",
  },
];

export default function Home() {
  return (
    <div>
      {/* Hero section */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Scheduling made{" "}
              <span className="text-blue-600">simple</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
              Book appointments with professionals instantly. No phone calls, no
              back-and-forth emails. Just pick a time that works for you.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link href="/book">
                <Button size="lg">Book an Appointment</Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="lg">
                  Create an Account
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Background gradient */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-blue-100 opacity-30 blur-3xl dark:bg-blue-900 dark:opacity-20" />
        </div>
      </section>

      {/* Features section */}
      <section className="border-t border-gray-200 dark:border-gray-800">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Everything you need to manage appointments
            </h2>
            <p className="mt-4 text-gray-600 dark:text-gray-300">
              A complete scheduling platform designed for both clients and
              service providers.
            </p>
          </div>

          <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 sm:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title} className="p-2">
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950">
                    <feature.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="border-t border-gray-200 bg-blue-50 dark:border-gray-800 dark:bg-blue-950/20">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold">Ready to get started?</h2>
            <p className="mt-4 text-gray-600 dark:text-gray-300">
              Create your free account and start booking in minutes.
            </p>
            <div className="mt-8">
              <Link href="/register">
                <Button size="lg">Sign up for free</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
