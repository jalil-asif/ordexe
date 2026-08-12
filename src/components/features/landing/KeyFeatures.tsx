import { Card } from "@/components/ui/card";
import { CornerDownRight, ArrowRightCircle } from "lucide-react";
import Link from "next/link";

const features = [
  {
    title: "Manage 3D Storefronts.",
    description:
      "Easily manage and deploy immersive 3D catalogs across all platforms. Synchronize your inventory without switching accounts or leaving the dashboard.",
    link: "/features/storefronts",
  },
  {
    title: "Unified Spatial Inbox.",
    description:
      "Read and reply to messages and comments across web, mobile, and VR in a single place. Engage with customers and avatars in real-time.",
    link: "/features/inbox",
  },
  {
    title: "Launch Targeted Campaigns.",
    description:
      "Get more people to see and engage with your business by boosting marketing campaigns tailored to drive virtual foot traffic and conversions.",
    link: "/features/campaigns",
  },
  {
    title: "Spatial Analytics & Heatmaps.",
    description:
      "See how your spaces are performing, track key trends, and learn more about your audience's dwell times and interactive engagement.",
    link: "/features/analytics",
  },
];

export default function KeyFeatures() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-col items-center mb-14">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-6">
            <CornerDownRight className="h-4 w-4 text-muted-foreground" />
            <span>Key Features</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground text-center">
            Discover how Ordexe <br /> helps businesses
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className={`rounded-[2rem] p-8 sm:p-10 ${(Math.floor(index / 2) + index) % 2 === 0 ? "bg-subtle ring-0!" : "bg-card"}`}
            >
              <div>
                <h3 className="text-2xl font-medium text-foreground mb-4 leading-tight tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-base">
                  {feature.description}
                </p>
              </div>

              <div className="mt-10">
                <Link
                  href={feature.link}
                  className="inline-flex items-center gap-2 text-primary hover:opacity-80 transition-opacity font-medium"
                >
                  <ArrowRightCircle className="h-6 w-6 stroke-[1.5]" />
                  Learn more
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
