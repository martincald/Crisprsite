import type { DnaColor } from '../sprites/cow';

// Copy from design/Game.dc.html and design/Results.dc.html, checked against the paper.
export type Fact = {
  id: DnaColor;
  name: string;
  kind: string;
  fact: string;
  source: string;
  side: string;
  /** Shorter line for the results screen. Text between underscores is italic. */
  summary: string;
  /** Colour name used in "Catch the ___ strand next round." */
  colorName: string;
};

export const FACTS: Fact[] = [
  {
    id: 'cyan',
    name: 'Babesia blocker',
    kind: 'Tick edit · vs BABS',
    fact: 'In a lab study, changing gene activity inside cattle ticks changed whether the parasite _Babesia bovis_ showed up in their offspring.',
    source: 'Hussein et al., 2019 (RNA interference, lab only)',
    side: 'Edited ticks could change wild tick populations in ways nobody can predict.',
    summary: 'Editing tick genes might stop _Babesia bovis_ reaching tick offspring, but this was only tested in a lab.',
    colorName: 'cyan',
  },
  {
    id: 'magenta',
    name: 'Anaplasma blocker',
    kind: 'Tick edit · vs ANA',
    fact: 'Babesiosis and anaplasmosis together are called tick fever. In southern Rio Grande do Sul records, 44% of cattle that got sick died.',
    source: 'Oliveira et al., 2017 (one region, 1978 to 2014)',
    side: 'Only stops one pathogen. Other tick-borne diseases still get through.',
    summary: 'In one region of Brazil, 44% of cattle that caught tick fever died.',
    colorName: 'pink',
  },
  {
    id: 'amber',
    name: 'Resistance gene',
    kind: 'Cow edit · vs RESI',
    fact: 'By 2024, ticks in Brazil resisted 6 of the 7 acaricide classes sold there, so chemical treatments keep failing.',
    source: 'Klafke et al., 2024',
    side: 'Like sickle cell, one change can bring new problems. Moo-Man moves slower for 5 seconds.',
    summary: 'A cow edit could help where acaricides fail, but one gene change can cause side effects, like sickle cell.',
    colorName: 'yellow',
  },
  {
    id: 'lime',
    name: 'Germline edit',
    kind: 'Cow edit, passed to calves · vs BACK',
    fact: 'The US started fighting cattle ticks in 1906 and still keeps a quarantine zone on the Texas border. Ticks keep coming back.',
    source: 'USDA APHIS, n.d.',
    side: 'Every calf inherits the edit, so any mistake gets inherited too.',
    summary: 'Every calf would inherit the edit. The US has fought cattle ticks since 1906 and still keeps a quarantine zone.',
    colorName: 'green',
  },
];

export const FACT_BY_ID = Object.fromEntries(FACTS.map((f) => [f.id, f])) as Record<DnaColor, Fact>;

/** Render "_word_" as italics (species names). */
export function italics(text: string): (string | { i: string })[] {
  return text.split(/_([^_]+)_/).map((part, n) => (n % 2 ? { i: part } : part));
}
