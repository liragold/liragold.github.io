import { FranchiseHub, FranchiseTier, JewelleryProduct, StoreCategoryFilter } from '../types';
import imgBridalNecklace from '../assets/images/hero_gold_heritage_necklace_1797958744345.jpg';
import imgRamGoldRing9k from '../assets/images/ram_gold_ring_9k_1798270990683.jpg';
import imgCrescentMangalsutra18k from '../assets/images/crescent_mangalsutra_18k_1798270991791.jpg';
import imgKoreanRingMale from '../assets/images/korean_ring_male_1798037418362.jpg';
import imgKoreanRingFemale from '../assets/images/korean_ring_female_1798037418915.jpg';
import imgKoreanChainMale from '../assets/images/korean_chain_male_1798037418816.jpg';
import imgKoreanChainFemale from '../assets/images/korean_chain_female_1798037418483.jpg';
import imgGoldJhumka from '../assets/images/product_gold_jhumka_earrings_1797958744826.jpg';
import imgGoldBangles from '../assets/images/product_gold_bangles_pair_1797958746272.jpg';
import imgGoldChain from '../assets/images/product_gold_chain_1797967473151.jpg';
import imgGoldBracelet from '../assets/images/product_gold_bracelet_1797967473957.jpg';
import imgGoldNosepin from '../assets/images/product_gold_nosepin_1797967498927.jpg';
import imgGoldCoin from '../assets/images/product_gold_coin_24k_1797958746068.jpg';
import imgSilverWatch from '../assets/images/product_silver_watch_1797967473760.jpg';
import imgSilverBottle from '../assets/images/product_silver_bottle_1797967474948.jpg';
import imgSilverPen from '../assets/images/product_silver_pen_1797967497562.jpg';
import imgSilverPayal from '../assets/images/product_silver_payal_anklet_1797958746461.jpg';
import imgSilverPayalBridal from '../assets/images/silver_payal_bridal_1798038435130.jpg';
import imgSilverPayalDaily from '../assets/images/silver_payal_daily_1798038440723.jpg';
import imgSilverPayalKorean from '../assets/images/silver_payal_korean_1798038434149.jpg';
import imgSilverBichiya from '../assets/images/product_silver_bichiya_1797967499898.jpg';
import imgSilverThali from '../assets/images/product_silver_pooja_thali_1797958746773.jpg';
import imgGoldChudi from '../assets/images/gold_chudi_set_1798038162544.jpg';
import imgWomenRopeChain from '../assets/images/women_rope_chain_1798038162787.jpg';
import imgWomenCharmBracelet from '../assets/images/women_charm_bracelet_1798038162211.jpg';
import imgMensGoldRing9k from '../assets/images/mens_gold_ring_9k_1798038162379.jpg';
import imgWomensClassicRing from '../assets/images/womens_classic_ring_18k_1798038180195.jpg';
import imgSilverWatchWomen from '../assets/images/silver_watch_women_1798038182756.jpg';
import imgSilverRingUnisex from '../assets/images/silver_ring_unisex_1798038183855.jpg';

export const METAL_RATES = {
  gold9k: 3010,
  gold14k: 4680,
  gold18k: 6015,
  gold22k: 7350,
  silver925: 98,
};

export const GST_RATE = 0.03;
export const FLAT_MAKING_PCT = 29; // Finalized Flat 29% Making Charge
export const MAKING_CAP_MULTIPLIER = 2; // Finalized 2× Making Charge Lifetime Cap
export const DAILY_CAP_PCT = 0.10; // 10% of Lifetime Cap per day (= 20% of making/day)
export const DIRECT_BONUS_PCT = 0.05; // 5% direct bonus reference (Making BV)
export const MATCHING_PCT = 0.05; // 5% team matching reference (20 levels)
export const DEFAULT_BV_PCT = 1.0; // Making-Only 100% BV (0% on raw metal)

// Zero-Loss Net Making Pool Economics (Company Dynamic UPI QR = 0% gateway fee)
export const KARIGAR_COST_PCT = 0.08; // ~8% of metal value (karigar + wastage + hallmarking)
export const FRANCHISE_MARGIN_PCT = 0.02; // 2.0% Direct Franchise commission
export const FRANCHISE_DELIVERY_RS = 150; // ₹150 handover share
export const PACKING_BULK_TRANSIT_RS = 470; // Velvet box + seal + bulk transit share
export const NET_MAKING_POOL_PCT = 0.50; // 50% Net Making → Daily Pool; 50% Company Profit
export const POOL_DIRECT_SHARE_PCT = 0.20; // 20% of Daily Pool → Direct Referrals
export const POOL_MATCH_SHARE_PCT = 0.80; // 80% of Daily Pool → 20-Level Weighted Matching

export const PRODUCTS: JewelleryProduct[] = [
  {
    id: 'kundan-bridal-necklace',
    sku: 'SK-G22-101',
    name: 'Rajwada Kundan Bridal Necklace',
    category: 'gold_22k',
    categoryLabel: '22K Gold',
    gender: 'Women',
    purity: '22K (916)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 48.5,
    netWeightG: 42.0,
    metalRatePerG: METAL_RATES.gold22k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Hand-set polki filigree necklace framed in heirloom 22K yellow gold with fine seed-pearl drops. Ideal for bridal trousseaus and high-value cap activation.',
    dimensions: 'Length 44 cm · Adjustable silk dori',
    image: imgBridalNecklace,
    productType: 'necklace',
    collectionStyle: 'heritage',
    inStock: true,
    tag: 'Signature',
  },
  {
    id: 'shri-ram-gold-ring-9k',
    sku: 'SK-G09-405',
    name: 'Shri Ram Pavé Men’s Gold Ring (9K)',
    category: 'gold_9_18k',
    categoryLabel: '9K Gold',
    gender: 'Men',
    productType: 'ring',
    collectionStyle: 'heritage',
    purity: '9K (375)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 2.872,
    stoneWeightG: 0.084,
    netWeightG: 2.788,
    metalRatePerG: METAL_RATES.gold9k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Sculpted satin-finish 9K hallmarked yellow gold signet ring featuring embossed Devanagari "राम" plaque framed by rhodium-tipped micro-pavé accent stones and fluted shoulders.',
    dimensions: 'Face width 11 mm · Sizes 16–24',
    image: imgRamGoldRing9k,
    inStock: true,
    tag: 'Devotional · Ring',
  },
  {
    id: 'crescent-mangalsutra-18k',
    sku: 'SK-G18-406',
    name: 'Crescent Stone Mangalsutra Pendant (18K)',
    category: 'gold_9_18k',
    categoryLabel: '18K Gold',
    gender: 'Women',
    productType: 'pendant',
    collectionStyle: 'heritage',
    purity: '18K (750)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 1.918,
    stoneWeightG: 0.173,
    netWeightG: 1.745,
    metalRatePerG: METAL_RATES.gold18k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Graceful crescent tanmaniya mangalsutra pendant crafted in 18K hallmarked gold with dual black-bead chain loops, micro-pavé arch, ribbed gold filigree, and sparkling pear-drop charm.',
    dimensions: 'Span 34 mm · Fits dual-strand black bead chain',
    image: imgCrescentMangalsutra18k,
    inStock: true,
    tag: 'Mangalsutra · 18K',
  },
  {
    id: 'seoul-matte-mens-ring',
    sku: 'SK-G18-401',
    name: 'Seoul Matte Men’s Band Ring (18K)',
    category: 'gold_9_18k',
    categoryLabel: '18K Gold',
    gender: 'Men',
    productType: 'ring',
    collectionStyle: 'korean',
    purity: '18K (750)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 5.8,
    netWeightG: 5.8,
    metalRatePerG: METAL_RATES.gold18k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Architectural Korean-style men’s ring crafted in brushed matte 18K champagne gold with crisp bevelled shoulders and a mirror-polished comfort interior.',
    dimensions: 'Band width 6.5 mm · Sizes 16–24',
    image: imgKoreanRingMale,
    inStock: true,
    tag: 'Korean · Ring',
  },
  {
    id: 'hana-pearl-womens-ring',
    sku: 'SK-G18-402',
    name: 'Hana Pearl Twist Women’s Ring (18K)',
    category: 'gold_9_18k',
    categoryLabel: '18K Gold',
    gender: 'Women',
    productType: 'ring',
    collectionStyle: 'korean',
    purity: '18K (750)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 3.4,
    netWeightG: 3.1,
    metalRatePerG: METAL_RATES.gold18k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Minimalist Seoul-inspired twisted 18K gold band crowned with a luminous freshwater pearl and bezel-set accent stone for effortless daily elegance.',
    dimensions: 'Sizes 10–18 · Lightweight stackable',
    image: imgKoreanRingFemale,
    inStock: true,
    tag: 'Korean · Ring',
  },
  {
    id: 'minho-herringbone-mens-chain',
    sku: 'SK-G14-403',
    name: 'Minho Sleek Men’s Chain (14K)',
    category: 'gold_9_18k',
    categoryLabel: '14K Gold',
    gender: 'Men',
    productType: 'chain',
    collectionStyle: 'korean',
    purity: '14K (585)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 12.5,
    netWeightG: 12.5,
    metalRatePerG: METAL_RATES.gold14k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Modern Korean-style flat herringbone men’s chain in 14K hallmarked gold with fluid satin drape and a seamless minimalist barrel clasp.',
    dimensions: 'Length 52 cm · Width 4.2 mm',
    image: imgKoreanChainMale,
    inStock: true,
    tag: 'Korean · Chain',
  },
  {
    id: 'sora-clover-womens-chain',
    sku: 'SK-G18-404',
    name: 'Sora Clover Layered Women’s Chain (18K)',
    category: 'gold_9_18k',
    categoryLabel: '18K Gold',
    gender: 'Women',
    productType: 'chain',
    collectionStyle: 'korean',
    purity: '18K (750)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 7.2,
    netWeightG: 6.8,
    metalRatePerG: METAL_RATES.gold18k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Dainty Korean-style double-strand 18K gold chain pairing a beaded fine cable link with a mother-of-pearl four-leaf clover charm.',
    dimensions: 'Length 40–45 cm · Adjustable clasp',
    image: imgKoreanChainFemale,
    inStock: true,
    tag: 'Korean · Chain',
  },
  {
    id: 'temple-jhumka-earrings',
    sku: 'SK-G22-102',
    name: 'Devika Temple Jhumka Earrings',
    category: 'gold_22k',
    categoryLabel: '22K Gold',
    gender: 'Women',
    purity: '22K (916)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 16.4,
    netWeightG: 15.2,
    metalRatePerG: METAL_RATES.gold22k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Sculpted bell jhumka earrings carved in antique matte 22K gold with subtle ruby-emerald floral crowns and delicate pearl fringe.',
    dimensions: 'Height 4.8 cm · Push-back clasp',
    image: imgGoldJhumka,
    productType: 'earring',
    inStock: true,
  },
  {
    id: 'diamond-cut-bangles',
    sku: 'SK-G18-103',
    name: 'Kashi Carved Kangan Pair (18K)',
    category: 'gold_9_18k',
    categoryLabel: '18K Gold',
    gender: 'Women',
    purity: '18K (750)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 24.0,
    netWeightG: 24.0,
    metalRatePerG: METAL_RATES.gold18k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Strong everyday hinged bridal kangan bangles crafted in 18K (750) yellow gold with crisp diamond-cut jaali engraving and reinforced screw lock.',
    dimensions: 'Size 2.4 / 2.6 · Width 11 mm',
    image: imgGoldBangles,
    productType: 'bangle',
    inStock: true,
    tag: 'Kangan',
  },
  {
    id: 'shagun-chudi-set',
    sku: 'SK-G22-105',
    name: 'Shagun 22K Gold Chudi Set (4 pcs)',
    category: 'gold_22k',
    categoryLabel: '22K Gold',
    gender: 'Women',
    purity: '22K (916)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 36.0,
    netWeightG: 36.0,
    metalRatePerG: METAL_RATES.gold22k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Traditional four-piece faceted 22K gold chudi set crafted for weddings and daily stacking with smooth rounded inner edges.',
    dimensions: 'Set of 4 · Sizes 2.2 / 2.4 / 2.6 / 2.8',
    image: imgGoldChudi,
    productType: 'bangle',
    inStock: true,
    tag: 'Chudi',
  },
  {
    id: 'sovereign-chain-14k',
    sku: 'SK-G14-104',
    name: 'Viraat Men Link Chain (14K)',
    category: 'gold_9_18k',
    categoryLabel: '14K Gold',
    gender: 'Men',
    purity: '14K (585)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 14.0,
    netWeightG: 14.0,
    metalRatePerG: METAL_RATES.gold14k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Bold everyday rope-link men’s chain drawn in 14K (585) gold with satin chamfered links and hallmarked lobster clasp.',
    dimensions: 'Length 55 cm · Gauge 3.0 mm',
    image: imgGoldChain,
    productType: 'chain',
    inStock: true,
    tag: 'Chain · Men',
  },
  {
    id: 'meera-chain-women',
    sku: 'SK-G22-106',
    name: 'Meera Women Rope Chain (22K)',
    category: 'gold_22k',
    categoryLabel: '22K Gold',
    gender: 'Women',
    purity: '22K (916)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 10.5,
    netWeightG: 10.5,
    metalRatePerG: METAL_RATES.gold22k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Graceful fine-twisted 22K gold chain built for solo wear or pairing with lotus and mangalsutra pendants.',
    dimensions: 'Length 46 cm · S-hook clasp',
    image: imgWomenRopeChain,
    productType: 'chain',
    inStock: true,
    tag: 'Chain · Women',
  },
  {
    id: 'raghav-bracelet-men',
    sku: 'SK-G18-107',
    name: 'Raghav Men Curb Bracelet (18K)',
    category: 'gold_9_18k',
    categoryLabel: '18K Gold',
    gender: 'Men',
    purity: '18K (750)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 18.0,
    netWeightG: 18.0,
    metalRatePerG: METAL_RATES.gold18k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Heavy-gauge 18K yellow gold curb-link bracelet with brushed satin box clasp and double safety lock.',
    dimensions: 'Length 21 cm · Width 7.5 mm',
    image: imgGoldBracelet,
    productType: 'bracelet',
    inStock: true,
    tag: 'Bracelet · Men',
  },
  {
    id: 'kavya-bracelet-women',
    sku: 'SK-G14-108',
    name: 'Kavya Women Charm Bracelet (14K)',
    category: 'gold_9_18k',
    categoryLabel: '14K Gold',
    gender: 'Women',
    purity: '14K (585)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 8.5,
    netWeightG: 8.5,
    metalRatePerG: METAL_RATES.gold14k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Slim articulated 14K gold bracelet accented with diamond-cut oval links and adjustable extender ring.',
    dimensions: 'Length 17.5–19.5 cm · Lightweight',
    image: imgWomenCharmBracelet,
    productType: 'bracelet',
    inStock: true,
    tag: 'Bracelet · Women',
  },
  {
    id: 'ananya-nose-pin',
    sku: 'SK-G18-109',
    name: 'Ananya Floral Nose Pin (18K)',
    category: 'gold_9_18k',
    categoryLabel: '18K Gold',
    gender: 'Women',
    purity: '18K (750)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 1.4,
    netWeightG: 1.2,
    metalRatePerG: METAL_RATES.gold18k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Delicate five-petal floral nose pin sculpted in 18K hallmarked gold with a sparkling bezel-set centre accent and secure screw back.',
    dimensions: 'Diameter 5.5 mm · Screw-post fit',
    image: imgGoldNosepin,
    productType: 'nosepin',
    inStock: true,
    tag: 'Nose Pin',
  },
  {
    id: 'gold-ring-9k',
    sku: 'SK-G09-302',
    name: 'Aarav Men Gold Ring (9K)',
    category: 'gold_9_18k',
    categoryLabel: '9K Gold',
    gender: 'Men',
    purity: '9K (375)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 4.5,
    netWeightG: 4.5,
    metalRatePerG: METAL_RATES.gold9k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Minimalist comfort-fit men’s band crafted in durable 9K (375) real gold with brushed satin center and polished bevelled edges.',
    dimensions: 'Width 5 mm · Sizes 16–24',
    image: imgMensGoldRing9k,
    productType: 'ring',
    inStock: true,
    tag: 'Ring · Men',
  },
  {
    id: 'nandini-ring-women',
    sku: 'SK-G18-110',
    name: 'Nandini Women Classic Ring (18K)',
    category: 'gold_9_18k',
    categoryLabel: '18K Gold',
    gender: 'Women',
    purity: '18K (750)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 3.8,
    netWeightG: 3.6,
    metalRatePerG: METAL_RATES.gold18k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Refined scalloped 18K gold ring for women designed for everyday wear, festive gifting, and effortless stacking.',
    dimensions: 'Sizes 10–18 · Polished shank',
    image: imgWomensClassicRing,
    productType: 'ring',
    inStock: true,
    tag: 'Ring · Women',
  },
  {
    id: 'lotus-gold-pendant-9k',
    sku: 'SK-G09-301',
    name: '9K Lotus Medallion Pendant',
    category: 'gold_9_18k',
    categoryLabel: '9K Gold',
    gender: 'Unisex',
    purity: '9K (375)',
    hallmark: 'BIS HUID Certified',
    grossWeightG: 6.0,
    netWeightG: 6.0,
    metalRatePerG: METAL_RATES.gold9k,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Accessible 9K (375) real gold medallion embossed with a frosted lotus motif—crafted for everyday wear and meaningful festive gifting.',
    dimensions: 'Diameter 22 mm · Bail fits 3 mm chain',
    image: imgGoldCoin,
    productType: 'pendant',
    inStock: true,
    tag: 'Entry Gold',
  },
  {
    id: 'silver-watch-men',
    sku: 'SK-S925-204',
    name: 'Arjun 925 Silver Men’s Watch',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Men',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 148.0,
    netWeightG: 110.0,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Hand-finished 925 sterling silver case and link bracelet men’s timepiece with crisp sunburst dial and Japanese quartz movement.',
    dimensions: 'Dial 40 mm · Adjustable silver strap',
    image: imgSilverWatch,
    productType: 'watch',
    inStock: true,
    tag: 'Watch · Men',
  },
  {
    id: 'silver-watch-women',
    sku: 'SK-S925-205',
    name: 'Diya 925 Silver Women’s Watch',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Women',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 92.0,
    netWeightG: 72.0,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Slender 925 sterling silver bracelet watch for women with mother-of-pearl minimalist dial and rhodium anti-tarnish coat.',
    dimensions: 'Dial 28 mm · Jewellery clasp',
    image: imgSilverWatchWomen,
    productType: 'watch',
    inStock: true,
    tag: 'Watch · Women',
  },
  {
    id: 'silver-bottle-heritage',
    sku: 'SK-S925-206',
    name: 'Amrit 925 Silver Water Bottle',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Unisex',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 340.0,
    netWeightG: 340.0,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Leak-proof handcrafted 925 sterling silver hydration bottle accented with a finely chased heritage band—ideal for gifting and wellness.',
    dimensions: 'Capacity 750 ml · Screw-seal cap',
    image: imgSilverBottle,
    productType: 'silver_gift',
    inStock: true,
    tag: 'Silver Bottle',
  },
  {
    id: 'silver-pen-engraved',
    sku: 'SK-S925-207',
    name: 'Rajeshwar 925 Silver Pen',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Unisex',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 52.0,
    netWeightG: 42.0,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Executive herringbone-engraved 925 sterling silver fountain/roller pen presented in a velvet keepsake box.',
    dimensions: 'Length 13.8 cm · Refillable nib',
    image: imgSilverPen,
    productType: 'silver_gift',
    inStock: true,
    tag: 'Silver Pen',
  },
  {
    id: 'silver-bridal-payal',
    sku: 'SK-S925-201',
    name: 'Mayur 925 Silver Payal Set',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Women',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 65.0,
    netWeightG: 65.0,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Oxidized floral-link bridal anklets crafted in solid 925 sterling silver with softly toned ghungroo clusters and S-hook closure.',
    dimensions: 'Length 26 cm (pair) · Free size link',
    image: imgSilverPayal,
    productType: 'payal',
    inStock: true,
    tag: 'Payal',
  },
  {
    id: 'silver-dulhan-ghungroo-payal',
    sku: 'SK-S925-209',
    name: 'Rani Dulhan Ghungroo 925 Silver Payal',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Women',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 95.0,
    netWeightG: 95.0,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Heavy bridal antique 925 sterling silver payal featuring intricately carved floral links and dense cascading ghungroo bells with reinforced S-hook clasps.',
    dimensions: 'Length 26.5 cm (pair) · Heavy bridal fit',
    image: imgSilverPayalBridal,
    productType: 'payal',
    collectionStyle: 'heritage',
    inStock: true,
    tag: 'Bridal Payal',
  },
  {
    id: 'silver-daily-drop-payal',
    sku: 'SK-S925-210',
    name: 'Naina Minimal Daily 925 Silver Payal',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Women',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 28.0,
    netWeightG: 28.0,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Lightweight everyday 925 sterling silver chain payal adorned with spaced polished silver drop beads and rhodium anti-tarnish protection for snag-free comfort.',
    dimensions: 'Length 25.5 cm (pair) · Daily wear',
    image: imgSilverPayalDaily,
    productType: 'payal',
    inStock: true,
    tag: 'Daily Payal',
  },
  {
    id: 'silver-korean-heart-payal',
    sku: 'SK-S925-211',
    name: 'Suhani Korean Heart Charm 925 Silver Payal',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Women',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 20.0,
    netWeightG: 18.5,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Modern Korean-style double-layered 925 sterling silver anklet delicate enough for casual and festive styling, detailed with tiny polished hearts and freshwater pearls.',
    dimensions: 'Length 23–26 cm (pair) · Adjustable extender',
    image: imgSilverPayalKorean,
    productType: 'payal',
    collectionStyle: 'korean',
    inStock: true,
    tag: 'Korean · Payal',
  },
  {
    id: 'silver-bichiya-pair',
    sku: 'SK-S925-208',
    name: 'Suhag 925 Silver Bichiya Pair',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Women',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 12.0,
    netWeightG: 12.0,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Traditional adjustable pair of floral-embossed 925 sterling silver toe rings (bichiya) finished in soft antique silver polish.',
    dimensions: 'Adjustable open band · Pair of 2',
    image: imgSilverBichiya,
    productType: 'bichiya',
    inStock: true,
    tag: 'Bichiya',
  },
  {
    id: 'silver-pooja-thali',
    sku: 'SK-S925-202',
    name: 'Aarti Chased Silver Pooja Thali',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Unisex',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 240.0,
    netWeightG: 240.0,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Mirror-polished engraved ceremonial thali paired with matching diya and kumkum katori, presented in a velvet heirloom box.',
    dimensions: 'Diameter 22 cm · 3-piece set',
    image: imgSilverThali,
    productType: 'silver_gift',
    inStock: true,
  },
  {
    id: 'silver-signet-ring',
    sku: 'SK-S925-203',
    name: 'Surya 925 Silver Ring (Men/Women)',
    category: 'silver_925',
    categoryLabel: '925 Silver',
    gender: 'Unisex',
    purity: '925 Sterling',
    hallmark: '925 Assayed',
    grossWeightG: 14.5,
    netWeightG: 14.5,
    metalRatePerG: METAL_RATES.silver925,
    makingChargePct: FLAT_MAKING_PCT,
    description:
      'Minimalist comfort-fit band milled from heavy-gauge 925 sterling silver with brushed matte shoulders and rhodium anti-tarnish coat.',
    dimensions: 'Band width 6 mm · Sizes 14–22',
    image: imgSilverRingUnisex,
    productType: 'ring',
    inStock: true,
  },
];

export const STORE_CATEGORY_FILTERS: { key: StoreCategoryFilter; label: string }[] = [
  { key: 'all', label: 'All Styles' },
  { key: 'korean', label: 'Korean Style' },
  { key: 'ring_men', label: 'Ring · Men' },
  { key: 'ring_women', label: 'Ring · Women' },
  { key: 'chain_men', label: 'Chain · Men' },
  { key: 'chain_women', label: 'Chain · Women' },
  { key: 'bracelet_kangan', label: 'Bracelet & Kangan' },
  { key: 'earring_nosepin', label: 'Earrings & Nose Pin' },
  { key: 'silver_payal', label: 'Silver Payal' },
  { key: 'silver_essentials', label: 'Silver Essentials' },
];

export function matchesStoreCategory(
  product: JewelleryProduct,
  filter: StoreCategoryFilter
): boolean {
  if (filter === 'all') return true;
  if (filter === 'korean') return product.collectionStyle === 'korean';
  if (filter === 'ring_men') {
    return product.productType === 'ring' && (product.gender === 'Men' || product.gender === 'Unisex');
  }
  if (filter === 'ring_women') {
    return product.productType === 'ring' && (product.gender === 'Women' || product.gender === 'Unisex');
  }
  if (filter === 'chain_men') {
    return product.productType === 'chain' && (product.gender === 'Men' || product.gender === 'Unisex');
  }
  if (filter === 'chain_women') {
    return product.productType === 'chain' && (product.gender === 'Women' || product.gender === 'Unisex');
  }
  if (filter === 'bracelet_kangan') {
    return product.productType === 'bracelet' || product.productType === 'bangle';
  }
  if (filter === 'earring_nosepin') {
    return product.productType === 'earring' || product.productType === 'nosepin';
  }
  if (filter === 'silver_payal') {
    return product.productType === 'payal';
  }
  if (filter === 'silver_essentials') {
    return product.category === 'silver_925';
  }
  return true;
}

export function getJewellerySpecs(product: JewelleryProduct): {
  purityCode: string;
  gw: string;
  sw: string;
  nw: string;
} {
  const purityCode = product.purity.includes('9K')
    ? '9CT'
    : product.purity.includes('14K')
      ? '14CT'
      : product.purity.includes('18K')
        ? '18CT'
        : product.purity.includes('22K')
          ? '22CT'
          : '925';
  const rawSw =
    typeof product.stoneWeightG === 'number'
      ? product.stoneWeightG
      : Math.max(0, product.grossWeightG - product.netWeightG);
  return {
    purityCode,
    gw: product.grossWeightG.toFixed(3),
    sw: rawSw.toFixed(3),
    nw: product.netWeightG.toFixed(3),
  };
}

export interface OrderUnitEconomics {
  metalValue: number;
  makingCharge: number;
  preTaxPrice: number;
  gstAmount: number;
  finalPrice: number;
  bvValue: number;
  capAdded: number;
  dailyCapAdded: number;
  karigarCost: number;
  franchiseCost: number;
  packingCost: number;
  netMakingMargin: number;
  dailyPoolContribution: number;
  companyNetProfit: number;
}

export function computeOrderUnitEconomics(
  metalValue: number,
  makingCharge: number
): OrderUnitEconomics {
  const preTaxPrice = metalValue + makingCharge;
  const gstAmount = Math.round(preTaxPrice * GST_RATE);
  const finalPrice = preTaxPrice + gstAmount;
  // Finalized Lira Gold Rule: Making-Only 100% BV & 2× Making Lifetime Cap (10% Daily Cap)
  const bvValue = Math.round(makingCharge * DEFAULT_BV_PCT);
  const capAdded = Math.round(makingCharge * MAKING_CAP_MULTIPLIER);
  const dailyCapAdded = Math.round(capAdded * DAILY_CAP_PCT);

  // Zero-Loss Net Making Economics (Company Dynamic UPI QR = ₹0 gateway fee)
  const karigarCost = Math.round(metalValue * KARIGAR_COST_PCT);
  const franchiseCost =
    Math.round(preTaxPrice * FRANCHISE_MARGIN_PCT) + (preTaxPrice > 0 ? FRANCHISE_DELIVERY_RS : 0);
  const packingCost = preTaxPrice > 0 ? Math.min(PACKING_BULK_TRANSIT_RS, Math.round(makingCharge * 0.25)) : 0;
  const netMakingMargin = Math.max(0, makingCharge - karigarCost - franchiseCost - packingCost);
  const dailyPoolContribution = Math.round(netMakingMargin * NET_MAKING_POOL_PCT);
  const companyNetProfit = netMakingMargin - dailyPoolContribution;

  return {
    metalValue,
    makingCharge,
    preTaxPrice,
    gstAmount,
    finalPrice,
    bvValue,
    capAdded,
    dailyCapAdded,
    karigarCost,
    franchiseCost,
    packingCost,
    netMakingMargin,
    dailyPoolContribution,
    companyNetProfit,
  };
}

export function computeProductPrice(product: JewelleryProduct): OrderUnitEconomics {
  const metalValue = Math.round(product.netWeightG * product.metalRatePerG);
  const makingCharge = Math.round(metalValue * (product.makingChargePct / 100));
  return computeOrderUnitEconomics(metalValue, makingCharge);
}

// Sigma Six (SigmaEcosystemSingle.sol) verified core constants:
// PLAN_SPONSOR_BPS = 500 (5% Direct)
// MATCHING_BPS = 500 (5% 1:1 Team Matching)
// DAILY_MATCH_CAP_BPS = 1000 (10% of active 100% life cap per day)
// MAX_LEVELS = 20 (upline volume & member tracking depth; NO separate 12% level pool)
export const MAX_LEVELS = 20;

export interface LevelDepthSpec {
  level: number;
  maxMembers: number;
  tierLabel: string;
}

export const LEVEL_20_DEPTHS: LevelDepthSpec[] = Array.from({ length: MAX_LEVELS }, (_, i) => {
  const level = i + 1;
  const maxMembers = Math.pow(2, level);
  const tierLabel =
    level <= 2
      ? 'Foundation'
      : level <= 5
        ? 'Core Team'
        : level <= 10
          ? 'Growth Depth'
          : level <= 15
            ? 'Expansion Depth'
            : 'Apex Depth';
  return { level, maxMembers, tierLabel };
});

export interface CappingSimulationResult {
  selfMaking: number;
  lifetimeCap: number;
  dailyCap: number;
  matchedBV: number;
  companyOrderCount: number;
  totalDailyPool: number;
  directPoolSlice: number;
  matchPoolSlice: number;
  companyFixedProfit: number;
  netMakingPerOrder: number;
  userWeightedMatchRaw: number;
  payableMatchingToday: number;
  matchingOverflowFlushed: number;
  carryLeftBV: number;
  carryRightBV: number;
  daysToMaxCap: number | null;
}

export function simulatePlanEarnings(params: {
  selfGoldValue: number;
  leftMakingBV: number;
  rightMakingBV: number;
  dailyOrders: number;
  totalMatchedBVToday: number;
}): CappingSimulationResult {
  const selfMaking = Math.round(Math.max(0, params.selfGoldValue) * (FLAT_MAKING_PCT / 100));
  const unitEcon = computeOrderUnitEconomics(Math.round(Math.max(0, params.selfGoldValue)), selfMaking);
  const lifetimeCap = unitEcon.capAdded; // 2× Making Charge
  const dailyCap = unitEcon.dailyCapAdded; // 10% of 2× Making = 20% of Making/day

  // Daily Zero-Loss Making Pool across company orders (using ₹1L gold ref unit per order)
  const refUnit = computeOrderUnitEconomics(100000, Math.round(100000 * (FLAT_MAKING_PCT / 100)));
  const companyOrderCount = Math.max(1, Math.round(params.dailyOrders));
  const totalDailyPool = refUnit.dailyPoolContribution * companyOrderCount;
  const companyFixedProfit = refUnit.companyNetProfit * companyOrderCount;
  const directPoolSlice = Math.round(totalDailyPool * POOL_DIRECT_SHARE_PCT);
  const matchPoolSlice = totalDailyPool - directPoolSlice;

  // 20-Level Weighted Team Matching Share from Today's Matching Pool
  const matchedBV = Math.min(Math.max(0, params.leftMakingBV), Math.max(0, params.rightMakingBV));
  const denomBV = Math.max(matchedBV, Math.max(1, params.totalMatchedBVToday));
  const userWeightedMatchRaw = matchedBV > 0 ? Math.round((matchedBV / denomBV) * matchPoolSlice) : 0;

  // Strictly gated by 10% Daily Cap & 2× Making Lifetime Cap; excess flushes to pool/reserve.
  const payableMatchingToday = Math.min(userWeightedMatchRaw, dailyCap, lifetimeCap);
  const matchingOverflowFlushed = Math.max(0, userWeightedMatchRaw - payableMatchingToday);
  const carryLeftBV = Math.max(0, params.leftMakingBV - matchedBV);
  const carryRightBV = Math.max(0, params.rightMakingBV - matchedBV);
  const daysToMaxCap =
    payableMatchingToday > 0 ? Math.ceil(lifetimeCap / payableMatchingToday) : null;

  return {
    selfMaking,
    lifetimeCap,
    dailyCap,
    matchedBV,
    companyOrderCount,
    totalDailyPool,
    directPoolSlice,
    matchPoolSlice,
    companyFixedProfit,
    netMakingPerOrder: refUnit.netMakingMargin,
    userWeightedMatchRaw,
    payableMatchingToday,
    matchingOverflowFlushed,
    carryLeftBV,
    carryRightBV,
    daysToMaxCap,
  };
}

export interface FranchiseTierSpec {
  tier: FranchiseTier;
  title: string;
  titleHi: string;
  stockDeposit: number;
  marginPct: number;
  deliveryShareRs: number;
  area: string;
  responsibilities: string;
}

export const SINGLE_FRANCHISE_SPEC: FranchiseTierSpec = {
  tier: 'direct',
  title: 'Direct Company Franchise',
  titleHi: 'Single Direct Franchise (Company se Seedha)',
  stockDeposit: 200000,
  marginPct: 2.0,
  deliveryShareRs: 150,
  area: '250–400 sq ft secure outlet',
  responsibilities:
    'Receives BIS hallmarked gold & 925 silver directly from Company Vault with zero middlemen. Handles customer verification, counter pickup, COD collection, and local delivery at a lean 2.0% margin.',
};

export const FRANCHISE_TIERS: FranchiseTierSpec[] = [SINGLE_FRANCHISE_SPEC];

export const DEFAULT_FRANCHISE_HUBS: FranchiseHub[] = [
  {
    hubId: 'hub-jaipur-miroad',
    name: 'Lira Gold Jaipur Direct',
    tier: 'direct',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302001',
    hours: '10:30 AM – 8:00 PM',
    marginPct: 2.0,
    active: true,
  },
  {
    hubId: 'hub-delhi-karolbagh',
    name: 'Karol Bagh Direct Franchise',
    tier: 'direct',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110005',
    hours: '11:00 AM – 8:30 PM',
    marginPct: 2.0,
    active: true,
  },
  {
    hubId: 'hub-mumbai-zaveri',
    name: 'Zaveri Bazaar Direct Franchise',
    tier: 'direct',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400002',
    hours: '10:00 AM – 8:00 PM',
    marginPct: 2.0,
    active: true,
  },
  {
    hubId: 'hub-lucknow-hazratganj',
    name: 'Hazratganj Direct Franchise',
    tier: 'direct',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    pincode: '226001',
    hours: '10:30 AM – 7:30 PM',
    marginPct: 2.0,
    active: true,
  },
  {
    hubId: 'hub-ahmedabad-cgroad',
    name: 'C.G. Road Direct Franchise',
    tier: 'direct',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '380009',
    hours: '11:00 AM – 8:00 PM',
    marginPct: 2.0,
    active: true,
  },
  {
    hubId: 'hub-indore-sarafa',
    name: 'Sarafa Direct Franchise',
    tier: 'direct',
    city: 'Indore',
    state: 'Madhya Pradesh',
    pincode: '452002',
    hours: '11:00 AM – 8:00 PM',
    marginPct: 2.0,
    active: true,
  },
];

export interface AutoPlacementSlot {
  parentCode: string;
  leg: 'left' | 'right';
  depth: number;
  rootLeg: 'left' | 'right';
}

/**
 * Automatic Team Placement (Top-to-Bottom, Left-to-Right / Level-Order BFS).
 * Always selects the first open slot across the tree so spillover benefits all members evenly.
 */
export function findNextAutoPlacement(
  nodes: { partnerCode: string; parentCode: string; leg: 'left' | 'right'; depth: number }[],
  rootCode: string
): AutoPlacementSlot {
  const childrenMap = new Map<string, { left?: string; right?: string }>();
  const rootLegMap = new Map<string, 'left' | 'right'>();

  // Group direct children under each parentCode
  for (const node of nodes) {
    const entry = childrenMap.get(node.parentCode) || {};
    if (node.leg === 'left' && !entry.left) entry.left = node.partnerCode;
    if (node.leg === 'right' && !entry.right) entry.right = node.partnerCode;
    childrenMap.set(node.parentCode, entry);
  }

  // BFS queue: { code, depth, rootLeg }
  const queue: { code: string; depth: number; rootLeg: 'left' | 'right' | null }[] = [
    { code: rootCode, depth: 0, rootLeg: null },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.depth >= 20) continue;
    const kids = childrenMap.get(current.code) || {};

    if (!kids.left) {
      return {
        parentCode: current.code,
        leg: 'left',
        depth: current.depth + 1,
        rootLeg: current.rootLeg || 'left',
      };
    }
    const leftRootLeg = current.rootLeg || 'left';
    rootLegMap.set(kids.left, leftRootLeg);
    queue.push({ code: kids.left, depth: current.depth + 1, rootLeg: leftRootLeg });

    if (!kids.right) {
      return {
        parentCode: current.code,
        leg: 'right',
        depth: current.depth + 1,
        rootLeg: current.rootLeg || 'right',
      };
    }
    const rightRootLeg = current.rootLeg || 'right';
    rootLegMap.set(kids.right, rightRootLeg);
    queue.push({ code: kids.right, depth: current.depth + 1, rootLeg: rightRootLeg });
  }

  return {
    parentCode: rootCode,
    leg: 'left',
    depth: 1,
    rootLeg: 'left',
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function tierDisplayLabel(_tier: FranchiseTier): string {
  return 'Direct Franchise';
}

export function statusDisplayLabel(status: string): string {
  switch (status) {
    case 'confirmed':
      return 'Confirmed';
    case 'preparing':
      return 'Preparing at Vault';
    case 'ready_pickup':
      return 'Ready at Franchise';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled';
    case 'pending':
      return 'Pending Review';
    case 'reviewing':
      return 'In Review';
    case 'approved':
      return 'Approved';
    case 'rejected':
      return 'Rejected';
    default:
      return status;
  }
}
