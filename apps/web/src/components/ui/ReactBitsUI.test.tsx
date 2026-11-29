import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SpotlightCard } from "./reactbits/SpotlightCard";
import { TiltedCard, TiltedCardLayer } from "./reactbits/TiltedCard";
import { BlurText } from "./reactbits/BlurText";
import { ScrollReveal } from "./reactbits/ScrollReveal";
import { Orb } from "./reactbits/Orb";
import { Iridescence } from "./reactbits/Iridescence";
import { Aurora } from "./reactbits/Aurora";
import { ScrollVelocityRow } from "./reactbits/ScrollVelocity";
import { GradientText } from "./reactbits/GradientText";
import { CountUp } from "./reactbits/CountUp";
import { CardSwap } from "./reactbits/CardSwap";
import { Dock } from "./reactbits/Dock";
import { CompareSlider } from "./reactbits/CompareSlider";
import { BorderBeam } from "./BorderBeam";

describe("UI Primitives & React Bits Components", () => {
  it("renders SpotlightCard in both light and dark modes with children", () => {
    const { rerender } = render(
      <SpotlightCard theme="light">Light Content</SpotlightCard>
    );
    expect(screen.getByText("Light Content")).toBeInTheDocument();

    rerender(<SpotlightCard theme="dark">Dark Content</SpotlightCard>);
    expect(screen.getByText("Dark Content")).toBeInTheDocument();
  });

  it("renders TiltedCard, BlurText, ScrollReveal, GradientText, and CountUp safely", () => {
    render(
      <>
        <h1>
          <BlurText text="Smart Visual Naming" trigger="load" />
        </h1>
        <GradientText>Crimson Highlight</GradientText>
        <CountUp to={100} suffix="+" />
        <TiltedCard captionText="Preview Tag" showTooltip>
          <TiltedCardLayer depth={20}>Floating Label</TiltedCardLayer>
        </TiltedCard>
        <ScrollReveal>
          <p>Revealed Section Content</p>
        </ScrollReveal>
      </>
    );

    expect(screen.getByRole("heading", { name: "Smart Visual Naming" })).toBeInTheDocument();
    expect(screen.getByText("Crimson Highlight")).toBeInTheDocument();
    expect(screen.getByText("100+")).toBeInTheDocument();
    expect(screen.getByText("Floating Label")).toBeInTheDocument();
    expect(screen.getByText("Revealed Section Content")).toBeInTheDocument();
  });

  it("renders WebGL Orb, Iridescence, Aurora, and ScrollVelocityRow without crashing in JSDOM", () => {
    const { container } = render(
      <div>
        <Aurora lightMode />
        <Orb />
        <Iridescence />
        <ScrollVelocityRow items={[<span key="1">Sample Item</span>]} />
        <BorderBeam active>Inside Beam</BorderBeam>
      </div>
    );
    expect(container.firstChild).toBeInTheDocument();
    expect(screen.getByText("Inside Beam")).toBeInTheDocument();
    expect(screen.getAllByText("Sample Item").length).toBeGreaterThanOrEqual(1);
  });

  it("renders interactive CardSwap, Dock, and CompareSlider controls", () => {
    const onSelectIndex = vi.fn();
    const onDockClick = vi.fn();

    render(
      <div>
        <CardSwap
          activeIndex={0}
          onSelectIndex={onSelectIndex}
          items={[
            {
              id: "c1",
              imageUrl: "https://example.com/1.jpg",
              originalName: "IMG_1.JPG",
              renamedName: "clean-one.jpg",
              category: "Pets",
              tags: ["Dog 99%"],
            },
            {
              id: "c2",
              imageUrl: "https://example.com/2.jpg",
              originalName: "IMG_2.JPG",
              renamedName: "clean-two.jpg",
              category: "Travel",
              tags: ["Peak 98%"],
            },
          ]}
        />
        <Dock
          items={[
            { id: "d1", label: "Upload Step", icon: <span>U</span>, onClick: onDockClick },
          ]}
        />
        <CompareSlider
          imageUrl="https://example.com/1.jpg"
          alt="Sample dog"
          beforeLabel="IMG_1.JPG"
          afterLabel="clean-one.jpg"
        />
      </div>
    );

    fireEvent.click(screen.getByRole("button", { name: "Upload Step" }));
    expect(onDockClick).toHaveBeenCalledTimes(1);

    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "72" } });
    expect(slider).toHaveValue("72");
  });
});
