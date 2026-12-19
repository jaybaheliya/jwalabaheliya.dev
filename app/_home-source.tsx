"use client";

import { CursorGlow } from "@/components/cursor-glow";
import { CustomCursor } from "@/components/custom-cursor";
import { JarvisHud } from "@/components/jarvis-hud";
import { MobileAppDock } from "@/components/portfolio/mobile-app-dock";
import { NavHeader } from "@/components/portfolio/nav-header";
import { HeroSection } from "@/components/portfolio/hero-section";
import { AboutSection, ExpertiseSection } from "@/components/portfolio/about-expertise";
import { ExperienceSection, SelectedWorkSection } from "@/components/portfolio/experience-work";
import {
  AIWorkflowSection,
  PerformanceSection,
  RecognitionSection,
} from "@/components/portfolio/performance-lab-ai-recognition";
import {
  ContactSection,
  PortfolioFooter,
  ScrollProgressBar,
  SectionRail,
} from "@/components/portfolio/contact-footer";

export default function PortfolioPage() {
  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-accent selection:text-accent-foreground">
      <NavHeader />
      <HeroSection />
      <AboutSection />
      <ExpertiseSection />
      <ExperienceSection />
      <SelectedWorkSection />
      <PerformanceSection />
      <AIWorkflowSection />
      <RecognitionSection />
      <ContactSection />
      <PortfolioFooter />
      <SectionRail />
      <ScrollProgressBar />
      <CursorGlow />
      <CustomCursor />
      <JarvisHud />
      <MobileAppDock />
    </main>
  );
}
