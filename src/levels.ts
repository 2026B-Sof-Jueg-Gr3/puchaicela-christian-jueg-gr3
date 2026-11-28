export type Surface = 'stone' | 'spring' | 'glass';
// Platform center X, landing height, width and material. The last ledge holds the beacon.
export type Ledge = readonly [number, number, number, Surface?];
export interface Stage {
  name: string;
  tip: string;
  sky: number;
  ridge: number;
  accent: number;
  needed: number;
  ledges: Ledge[];
  patrols: [number, number, number, number][];
}

export const stages: Stage[] = [
  {
    name: 'Valle del Alba', tip: 'Reúne 5 estrellas y entra en el faro iluminado.',
    sky: 0x243959, ridge: 0x476383, accent: 0xffc964, needed: 5,
    ledges: [[85,490,170],[245,455,155],[400,390,160],[570,325,155],[755,260,150],[890,180,112],[580,180,120],[765,450,190],[890,370,120]],
    patrols: [[700,820,433,65]]
  },
  {
    name: 'Jardín de los Resortes', tip: 'Las placas turquesa te impulsan al aterrizar.',
    sky: 0x183e46, ridge: 0x28666b, accent: 0x70efd6, needed: 5,
    ledges: [[82,492,164],[240,466,150,'spring'],[335,270,160],[510,220,120],[675,315,148],[798,435,150,'spring'],[875,220,135],[658,155,120],[470,130,120]],
    patrols: [[625,722,298,76]]
  },
  {
    name: 'Cantera de Cristal', tip: 'El cristal se quiebra al pisarlo y vuelve a formarse.',
    sky: 0x392d51, ridge: 0x665477, accent: 0xf9a3c4, needed: 6,
    ledges: [[80,494,160],[232,426,115,'glass'],[388,361,110,'glass'],[556,312,170],[730,247,100,'glass'],[880,175,127],[600,172,108,'glass'],[388,212,125],[210,155,137]],
    patrols: [[500,615,295,83]]
  },
  {
    name: 'Puerto del Eclipse', tip: 'Observa a los vigías antes de elegir tu ruta.',
    sky: 0x172441, ridge: 0x394974, accent: 0xaaa9ff, needed: 6,
    ledges: [[872,493,176],[710,425,190],[520,355,180],[330,415,152],[140,470,170,'spring'],[195,265,178],[390,200,150],[580,246,185],[775,168,148]],
    patrols: [[645,770,408,115],[124,258,248,94],[520,640,229,105]]
  },
  {
    name: 'Corona Astral', tip: 'Enlaza cristal y resortes para encender el último faro.',
    sky: 0x322d53, ridge: 0x644b66, accent: 0xffb879, needed: 7,
    ledges: [[82,496,164],[245,435,120,'glass'],[408,466,145,'spring'],[474,260,155],[645,205,116,'glass'],[824,270,165],[886,415,120,'spring'],[680,375,118,'glass'],[810,141,160]],
    patrols: [[418,528,243,93],[765,878,253,103]]
  }
];
