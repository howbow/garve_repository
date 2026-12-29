// Моделі каталогу. Це довідкові дані виробників, а не наявність: цін, років і стану тут немає.
// Відбір: марки й серії, які трапляються в оголошеннях Machineseeker і рейтингу Forklift International (грудень 2026).
// Рядок моделі: [назва, вантажопідйомність кг, найбільша висота підйому м, прохід Ast для палети 800 × 1200 вздовж м].
// null: у документі серії немає однозначного значення, на сайті буде «уточнюється».
// Висота підйому: найбільша зі щогл, які виробник пропонував. У конкретної машини вона залежить від її щогли.
import { categories } from './categories.js';
import { classes } from './classes.js';
import { sizes } from './sizes.js';

const LINDE = 'https://www.linde-mh.com/media/Datasheets/';
const series = [
  { brand: 'Linde', name: 'M25', cls: 'hand-pallet-truck', fuels: ['manual'], source: 'https://www.linde-mh.de/media/Datasheets/EN_ds_m25_br033_01_en_a_0318.pdf',
    rows: [['M25', 2500, 0.2, 1.84]] },
  { brand: 'Jungheinrich', name: 'AM', cls: 'hand-pallet-truck', fuels: ['manual'], source: 'https://jungheinrich-shop.si/en/hand-pallet-trucks/jungheinrich-am-22-capacity-2200-kg-fork-length-1150-mm--50432349-77010037',
    rows: [['AM 22', 2200, 0.2, 1.78]] },
  { brand: 'Linde', name: 'T14–T20, серія 1155', cls: 'electric-pallet-truck', fuels: ['electric'], source: LINDE + 'EN_ds_t14_t20_1155_en_c_0624_view.pdf',
    rows: [['T14', 1400, 0.2, 2.07], ['T16', 1600, 0.2, 2.14], ['T18', 1800, 0.2, 2.14], ['T20', 2000, 0.2, 2.21]] },
  { brand: 'Linde', name: 'T20–T25 AP/SP, серія 1156', cls: 'platform-pallet-truck', fuels: ['electric'], source: 'https://linde-mh.co.uk/media/Datasheets/EN_ds_t20_25_ap_sp_1156_en_c_0225_view.pdf',
    rows: [['T20 AP', 2000, 0.2, 2.7], ['T25 AP', 2500, 0.2, null], ['T20 SP', 2000, 0.2, 2.73], ['T25 SP', 2500, 0.2, null]] },
  { brand: 'Jungheinrich', name: 'EJE 114–120', cls: 'electric-pallet-truck', fuels: ['electric'], source: 'https://www.jungheinrich.co.uk/products/new-forklifts/pallet-trucks/electric-pallet-trucks/eje-114-116-118-120-108226',
    rows: [['EJE 114', 1400, 0.2, 2.25], ['EJE 116', 1600, 0.2, 2.25], ['EJE 118', 1800, 0.2, 2.25], ['EJE 120', 2000, 0.2, 2.25]] },
  { brand: 'Jungheinrich', name: 'ERE 120–225', cls: 'platform-pallet-truck', fuels: ['electric'], source: 'https://specs.lectura.de/datasheet-downloads/ere-120-125-225-230-en(074).pdf',
    rows: [['ERE 120', 2000, 0.2, null], ['ERE 125', 2500, 0.2, null], ['ERE 225', 2500, 0.2, null]] },
  { brand: 'STILL', name: 'EXU 16–22', cls: 'electric-pallet-truck', fuels: ['electric'], source: 'https://specs.lectura.de/datasheet-downloads/exu-exh-de(78c).pdf',
    rows: [['EXU 16', 1600, 0.2, 2.02], ['EXU 18', 1800, 0.2, 2.02], ['EXU 20', 2000, 0.2, 2.07], ['EXU 22', 2200, 0.2, 2.11]] },
  { brand: 'BT', name: 'Levio W', cls: 'electric-pallet-truck', fuels: ['electric'], source: 'https://www.slideshare.net/slideshow/bt-levio-brochure/37347620',
    rows: [['Levio LWE130', 1300, 0.2, null], ['Levio LWE140', 1400, 0.2, 1.89], ['Levio LWE160', 1600, 0.2, 1.95], ['Levio LWE180', 1800, 0.2, 1.95], ['Levio LWE200', 2000, 0.2, 1.95], ['Levio LWE250', 2500, 0.2, 1.95]] },

  { brand: 'Linde', name: 'L14–L20 AP, серія 1173', cls: 'platform-stacker', fuels: ['electric'], source: LINDE + 'ds_1173_l14ap_20ap_0315_ind_b.pdf',
    rows: [['L14 AP', 1400, 5.3, 2.5], ['L16 AP', 1600, 5.3, 2.5], ['L20 AP', 2000, 4.4, 2.62]] },
  { brand: 'Jungheinrich', name: 'EJC 110–112', cls: 'electric-stacker', fuels: ['electric'], source: 'https://www.jungheinrich.co.uk/products/new-forklifts/pallet-trucks/electric-pallet-stackers/ejc-110-112-108252',
    rows: [['EJC 110', 1000, 4.3, 2.13], ['EJC 112', 1200, 4.7, 2.13]] },
  { brand: 'STILL', name: 'EXV-SF', cls: 'platform-stacker', fuels: ['electric'], source: 'https://www.lectura-specs.com/datasheet-downloads/exv-sf(ebc).pdf',
    rows: [['EXV-SF 14', 1400, 6, 2.41], ['EXV-SF 14i', 1400, 6, 2.39], ['EXV-SF 16', 1600, 6, 2.41], ['EXV-SF 16i', 1600, 6, 2.39], ['EXV-SF 20', 2000, 4.4, 2.52], ['EXV-SF 20i', 2000, 4.4, 2.51]] },
  { brand: 'Jungheinrich', name: 'EJC 212–220', cls: 'electric-stacker', fuels: ['electric'], source: 'https://www.jungheinrich.co.uk/products/new-forklifts/pallet-trucks/electric-pallet-stackers/ejc-212-230-108258',
    rows: [['EJC 212', 1200, 6, null], ['EJC 214', 1400, 6, null], ['EJC 216', 1600, 6, null], ['EJC 220', 2000, 6, null]] },
  { brand: 'BT', name: 'Staxio P', cls: 'platform-stacker', fuels: ['electric'], source: 'https://www.centromotorsa.com.ar/wp-content/uploads/2017/06/BT-Staxio-P-SeriesSPE120-200.pdf',
    rows: [['Staxio SPE120', 1200, 6, 2.44], ['Staxio SPE140', 1400, 6, 2.47], ['Staxio SPE160', 1600, 6, 2.47], ['Staxio SPE200', 2000, 4, 2.48]] },

  { brand: 'Linde', name: 'E14–E18, серія 386', cls: 'electric-3-wheel', fuels: ['electric'], source: LINDE + 'EN_ds_e14_18_386_02evo_lion_en_b_0416.pdf',
    rows: [['E14', 1400, null, 3.31], ['E16 C', 1600, null, 3.32], ['E16', 1600, null, 3.41], ['E18', 1800, null, 3.43]] },
  { brand: 'Jungheinrich', name: 'EFG 213–220', cls: 'electric-3-wheel', fuels: ['electric'], source: 'https://www.lectura-specs.ro/datasheet-downloads/efg-213-215-216k-216-218k-218-220-en(4da).pdf',
    rows: [['EFG 213', 1300, 6.5, 3.23], ['EFG 215', 1500, null, 3.23], ['EFG 216k', 1600, 6.5, 3.35], ['EFG 216', 1600, 6.5, 3.45], ['EFG 218k', 1800, 6.5, 3.37], ['EFG 218', 1800, 6.5, 3.47], ['EFG 220', 2000, 6.5, 3.47]] },
  { brand: 'STILL', name: 'RX 20, триопорні', cls: 'electric-3-wheel', fuels: ['electric'], source: 'https://secondowner.com/storage/attachments/rx_20_14_15_16_18_20_en(3ff).pdf',
    rows: [['RX 20-14', 1400, 7.8, 3.34], ['RX 20-15', 1500, 7.8, 3.34], ['RX 20-16', 1600, 7.8, 3.34], ['RX 20-18', 1800, 7.7, 3.44], ['RX 20-20', 2000, 7.9, 3.55]] },
  { brand: 'Toyota', name: 'Traigo 48', cls: 'electric-3-wheel', fuels: ['electric'], source: 'https://www.slideshare.net/slideshow/toyota-traigo48-3/245262608',
    rows: [['8FBET15', 1500, 7.5, 3.24], ['8FBEKT16', 1600, 7.5, 3.34], ['8FBET16', 1600, 7.5, 3.45], ['8FBEKT18', 1800, 7.5, 3.35], ['8FBET18', 1800, 7.5, 3.46], ['8FBET20', 2000, 7.5, 3.46]] },

  { brand: 'Linde', name: 'E16–E20 P, серія 1275', cls: 'electric-4-wheel', fuels: ['electric'], source: 'https://www.linde-mh.de/media/Datasheets/EN_ds_e16_e20_br1275_en_a_0419.pdf',
    rows: [['E16 P', 1600, 6.2, 3.61], ['E16 PH', 1600, 6.2, 3.68], ['E20 PH', 2000, 6.2, 3.69]] },
  { brand: 'Linde', name: 'E20–E35, серія 387', cls: 'electric-4-wheel', fuels: ['electric'], source: LINDE + 'EN_ds_e20_35_br387_en_d_1213.pdf',
    rows: [['E20', 2000, 6.6, 3.77], ['E25', 2500, 6.6, 3.77], ['E25 L', 2500, 6.6, 3.92], ['E30', 3000, 6.6, 3.9], ['E30 L', 3000, 6.6, 3.99], ['E35 L', 3500, 6.6, 4.05]] },
  { brand: 'Jungheinrich', name: 'EFG 316–320', cls: 'electric-4-wheel', fuels: ['electric'], source: 'https://secondowner.com/storage/attachments/efg-316k-316-318k-318-320-en(982).pdf',
    rows: [['EFG 316k', 1600, 6.5, 3.61], ['EFG 316', 1600, 6.5, 3.73], ['EFG 318k', 1800, 6.5, 3.63], ['EFG 318', 1800, 6.5, 3.75], ['EFG 320', 2000, 6.5, 3.75]] },
  { brand: 'STILL', name: 'RX 20 P, чотириопорні', cls: 'electric-4-wheel', fuels: ['electric'], source: 'https://secondowner.com/storage/attachments/rx_20_14_15_16_18_20_en(3ff).pdf',
    rows: [['RX 20-16 P', 1600, null, 3.61], ['RX 20-18 P/h', 1800, null, 3.64], ['RX 20-20 P', 2000, null, 3.68], ['RX 20-20 P/h', 2000, null, 3.65]] },
  { brand: 'STILL', name: 'RX 60-25…35', cls: 'electric-4-wheel', fuels: ['electric'], source: 'https://secondowner.com/storage/attachments/rx_60_25_35_en(bd8).pdf',
    rows: [['RX 60-25', 2500, 7.7, 3.86], ['RX 60-25 L', 2500, null, 4.01], ['RX 60-30', 3000, 7.6, 3.94], ['RX 60-30 L', 3000, null, 4.03], ['RX 60-35', 3500, 7.3, 4.06]] },
  { brand: 'Toyota', name: 'Traigo 80', cls: 'electric-4-wheel', fuels: ['electric'], source: 'https://toyota-forklifts.eu/globalassets/00-product-jumplinks/elektrostapler-neu/toyota-traigo-80_2.0-5.0t_de.pdf',
    rows: [['8FBMKT20', 2000, 6.5, 3.7], ['8FBMKT25', 2500, 6.5, 3.83], ['8FBMT25', 2500, 6.5, 3.96], ['8FBMKT30', 3000, 6.5, 3.88], ['8FBMT30', 3000, 6.5, 3.98], ['8FBMT35', 3500, 6.5, 4.01], ['8FBMT40', 4000, 6.5, 4.46], ['8FBMT45', 4500, 6.5, 4.48], ['8FBMT50', 4990, 6.5, 4.62]] },

  { brand: 'Linde', name: 'H14–H20, серія 391', cls: 'engine-forklift', fuels: ['diesel', 'gas-petrol'], source: LINDE + 'EN_ds_h14_h20_br391evo_en_h_0619.pdf',
    rows: [['H14 D/T', 1400, null, 3.77], ['H16 D/T', 1600, null, 3.77], ['H18 D/T', 1800, null, 3.82], ['H20 D/T', 2000, null, 3.9]] },
  { brand: 'Linde', name: 'H25–H35, серія 393', cls: 'engine-forklift', fuels: ['diesel', 'gas-petrol'], source: 'https://www.linde-mh.es/media/Datasheets/ES_ds_393_h25_35evo_0919_es.pdf',
    rows: [['H25 D/T', 2500, 6.4, 4.27], ['H30 D/T', 3000, 6.4, 4.29], ['H35 D/T', 3500, 6.4, 4.33]] },
  { brand: 'Linde', name: 'H40–H50 EVO', cls: 'engine-forklift', fuels: ['diesel', 'gas-petrol'], source: 'https://www.linde-mh.co.uk/media/Datasheets/EN_ds_h40_h50_evo_en_d_1020_view.pdf',
    rows: [['H40 D/T', 4000, null, 4.56], ['H45 D/T', 4500, null, 4.64], ['H50 D/T', 4990, null, 4.68]] },
  { brand: 'Jungheinrich', name: 'DFG/TFG 425–435', cls: 'engine-forklift', fuels: ['diesel', 'gas-petrol'], source: 'https://secondowner.com/storage/attachments/dfg_tfg425_435_en(265).pdf',
    rows: [['DFG/TFG 425', 2500, null, 4.17], ['DFG/TFG 430', 3000, null, 4.29], ['DFG/TFG 435', 3500, null, 4.47]] },
  { brand: 'STILL', name: 'RX 70-22…35', cls: 'engine-forklift', fuels: ['diesel', 'gas-petrol'], source: 'https://secondowner.com/storage/attachments/Still_Frontstapler_RX_70_22-35_T_EN.pdf',
    rows: [['RX 70-22', 2200, 7.7, 4.12], ['RX 70-25', 2500, 7.7, 4.15], ['RX 70-30', 3000, 7.6, 4.24], ['RX 70-35', 3500, 7.3, 4.33]] },
  { brand: 'Toyota', name: 'Tonero 15–35', cls: 'engine-forklift', fuels: ['diesel', 'gas-petrol'], source: 'https://www.lectura-specs.es/datasheet-downloads/Toyota_GS_Diesel_02-8FG_02-8FDF_15-35.pdf',
    rows: [['8FGF/8FDF 15', 1500, 7, 3.81], ['8FGF/8FDF 18', 1750, 7, 3.83], ['8FGKF/8FDKF 20', 2000, 7, 3.9], ['8FGF/8FDF 20', 2000, 7, 4.07], ['8FGF/8FDF 25', 2500, 7, 4.15], ['8FGF/8FDF 30', 3000, 7, 4.34], ['8FGJF/8FDJF 35', 3500, 7, 4.41]] },
  { brand: 'Hyster', name: 'Fortens H2.0–3.5FT', cls: 'engine-forklift', fuels: ['diesel', 'gas-petrol'], source: 'https://www.adaptalift.com.au/aalg-admin/resources/used/hyster-h2-0-3-5ftver9.pdf',
    rows: [['H2.0FT', 2000, 6, 4.02], ['H2.5FT', 2500, 6, 4.09], ['H3.0FT', 3000, 5.8, 4.16], ['H3.5FT', 3500, 5.8, 4.27]] },

  { brand: 'Linde', name: 'R10–R25, серія 1120', cls: 'reach-truck', fuels: ['electric'], source: LINDE + 'EN_ds_r10_r25_br1120_en_d_0315.pdf',
    rows: [['R10 N', 1000, 8.5, 2.78], ['R12 N', 1200, 8.5, 2.78], ['R14', 1400, 8.5, 2.74], ['R14 HD', 1400, 9.4, 2.85], ['R14 N', 1400, 8.5, 2.79], ['R16', 1600, 8.5, 2.75], ['R16 HD', 1600, 11.4, 2.86], ['R16 N', 1600, 8.5, 2.79], ['R20', 2000, 11.4, 2.92], ['R20 HD', 2000, 12.9, 3], ['R20 N', 2000, 9.4, 2.99], ['R25', 2500, null, 3]] },
  { brand: 'Jungheinrich', name: 'ETV 110–116', cls: 'reach-truck', fuels: ['electric'], source: 'https://specs.lectura.de/datasheet-downloads/etv_110_116_en(a14).pdf',
    rows: [['ETV 110', 1000, 7.1, 2.66], ['ETV 112', 1200, 7.1, 2.67], ['ETV 114', 1400, 9, 2.7], ['ETV 116', 1600, 9, 2.77]] },
  { brand: 'Jungheinrich', name: 'ETV/ETM 214–216', cls: 'reach-truck', fuels: ['electric'], source: 'https://secondowner.com/storage/attachments/etv_214_216_en(e00).pdf',
    rows: [['ETV 214', 1400, 10.7, 2.72], ['ETV 216', 1600, 10.7, 2.77], ['ETM 214', 1400, 10.7, 2.76], ['ETM 216', 1600, 10.7, 2.77]] },
  { brand: 'Jungheinrich', name: 'ETV Q20/Q25', cls: 'multi-directional-reach-truck', fuels: ['electric'], source: 'https://www.jungheinrich.co.uk/products/new-forklifts/reach-trucks/etv-q20-q25-108304',
    rows: [['ETV Q20', 2000, 10.7, 2.79], ['ETV Q25', 2500, 10.7, 2.87]] },
  { brand: 'STILL', name: 'FM-X', cls: 'reach-truck', fuels: ['electric'], source: 'https://www.lectura-specs.nl/datasheet-downloads/fm_x_10_25_en(d8e).pdf',
    rows: [['FM-X 10', 1000, 7, 2.75], ['FM-X 10 N', 1000, 7, 2.82], ['FM-X 12', 1200, 7, 2.75], ['FM-X 12 N', 1200, 7, 2.82], ['FM-X 14', 1400, 9.8, 2.79], ['FM-X 14 N', 1400, 9.8, 2.85], ['FM-X 14 W', 1400, 9.8, 2.89], ['FM-X 17', 1700, 11.8, 2.8], ['FM-X 17 N', 1700, 11.8, 2.86], ['FM-X 17 W', 1700, 11.8, 2.91], ['FM-X 20', 2000, 13, 2.87], ['FM-X 20 N', 2000, 13, 2.95], ['FM-X 20 W', 2000, 13, 2.91], ['FM-X 22', 2200, 13, 2.94], ['FM-X 25', 2500, 12, 2.94]] },
  { brand: 'BT', name: 'Reflex RRE', cls: 'reach-truck', fuels: ['electric'], source: 'https://www.lectura-specs.es/datasheet-downloads/BT_Schubstapler_Reflex_RRE140-250_en(1ce).pdf',
    rows: [['Reflex RRE140', 1400, 9, 2.74], ['Reflex RRE160', 1600, 10.5, 2.74], ['Reflex RRE180', 1800, 11, 2.83], ['Reflex RRE200', 2000, null, 2.84], ['Reflex RRE250', 2500, null, 2.99]] },
];

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Спершу те, чого на вторинному ринку найбільше.
const order = ['electric-forklifts', 'engine-forklifts', 'reach-trucks', 'stackers', 'electric-pallet-trucks', 'pallet-trucks'];

export const models = series.flatMap(({ rows, name, ...s }) => rows.map(([model, load, height, aisle]) => {
  const { tyres: common, lithium = false, source: sizeSource, rows: sizeRows } = sizes[`${s.brand} ${name}`];
  const [length = null, body = null, width = null, mast = null, guard = null, battery = null, tyres = common] = sizeRows[model];
  const [volts, capacity] = battery ? battery.split('/') : [];
  const { category, places } = classes[s.cls];
  return {
    ...s, series: name, model, load, height, aisle, category, places,
    group: categories.find((c) => c.slug === category).group,
    size: { length, body, width, mast, guard }, tyres, sizeSource,
    battery: battery && { volts: Number(volts), capacity: /[^\d–]/.test(capacity) ? capacity : `${capacity}\u00a0А·год`, lithium },
    slug: slugify(`${s.brand} ${model}`),
    title: `${s.brand} ${model}`,
  };
})).sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
export const brands = [...new Set(models.map((m) => m.brand))].sort();
