'use client';
import { StoreProvider } from '@/lib/store';
import { Smooth, Progress, Cursor, Boot, Nav, Palette, Drawer } from '@/components/Shell';
import Hero from '@/components/Hero';
import DeskHero from '@/components/desk/DeskHero';
import { Compile } from '@/components/Compile';
import Real from '@/components/Real';
import Cinema from '@/components/Cinema';
import Magnet from '@/components/Magnet';
import { FluidTrail, Minimap, Curtains, ScrollFill } from '@/components/Fx';
import Trades from '@/components/Trades';
import Diff from '@/components/Diff';
import Story from '@/components/Story';
import Stack from '@/components/Stack';
import Pipeline from '@/components/Pipeline';
import Arizona from '@/components/Arizona';
import Pricing from '@/components/Pricing';
import Readme from '@/components/Readme';
import Checkout from '@/components/Checkout';
import Footer from '@/components/Footer';

export default function Page() {
  return (
    <StoreProvider>
      <Smooth /><Magnet /><Minimap /><Curtains /><ScrollFill /><Progress /><Cursor /><Boot /><Nav /><Palette /><Drawer />
      <main>
        <DeskHero /><Hero /><Trades /><Real /><Diff /><Story /><Stack /><Pipeline /><Cinema /><Arizona /><Pricing /><Readme /><Checkout />
      </main>
      <Footer />
    </StoreProvider>
  );
}
