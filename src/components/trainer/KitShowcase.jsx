import { Image } from "@/components/ui/image";

const KIT_IMAGE =
  "https://media.base44.com/images/public/6b0bce0e4fcccfa512926934/d8d28800a8f3a39764dc1a0d24240106_generated_image.png";

export default function KitShowcase() {
  return (
    <section className="mt-5 overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid md:grid-cols-[1.15fr_0.85fr]">
        <div className="relative aspect-[16/10] md:aspect-[16/9]">
          <Image
            src={KIT_IMAGE}
            alt="A 3D render of a digital IC trainer kit: breadboard, 74-series chips, DIP switches, lamps, a hex display and coloured patch wires"
            fittingType="fill"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center gap-3 p-6">
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-accent">The kit</p>
          <h2 className="font-display text-2xl leading-tight tracking-tight">
            A trainer you can hold in your head.
          </h2>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Switches in, lamps out, chips in between. Every part on this bench behaves like the real
            console — a pin is a pin, a wire is a wire, and the clock never lies.
          </p>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            <span>74LS series</span>
            <span>1–8 Hz clock</span>
            <span>Hex readout</span>
          </div>
        </div>
      </div>
    </section>
  );
}