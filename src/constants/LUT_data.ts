export interface FilterItem {
  id: string;
  name: string;
  brand: "Original" | "Agfa" | "Eastman" | "Fujifilm" | "Kodak";
  assetSource: any;
}

export interface RatioItem {
  id: string;
  name: string;
  value: "free" | "1_1" | "4_5" | "3_4" | "2_3" | "9_16";
}

export const LUT_FILTERS: FilterItem[] = [
  // --- GỐC ---
  { id: "neutral", name: "Ảnh Gốc", brand: "Original", assetSource: null },

  // --- AGFA ---
  {
    id: "agfa_advantix_100",
    name: "Advantix 100",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_advantix_100.png"),
  },
  {
    id: "agfa_advantix_200",
    name: "Advantix 200",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_advantix_200.png"),
  },
  {
    id: "agfa_advantix_400",
    name: "Advantix 400",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_advantix_400.png"),
  },
  {
    id: "agfa_agfachrome_ct_precisa_100",
    name: "Ct Precisa 100",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfachrome_ct_precisa_100.png"),
  },
  {
    id: "agfa_agfachrome_ct_precisa_200",
    name: "Ct Precisa 200",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfachrome_ct_precisa_200.png"),
  },
  {
    id: "agfa_agfachrome_rsx2_050",
    name: "Rsx2 050",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfachrome_rsx2_050.png"),
  },
  {
    id: "agfa_agfachrome_rsx2_100",
    name: "Rsx2 100",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfachrome_rsx2_100.png"),
  },
  {
    id: "agfa_agfachrome_rsx2_200",
    name: "Rsx2 200",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfachrome_rsx2_200.png"),
  },
  {
    id: "agfa_agfacolor_futura_100_plus",
    name: "Futura 100+",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_futura_100_plus.png"),
  },
  {
    id: "agfa_agfacolor_futura_200_plus",
    name: "Futura 200+",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_futura_200_plus.png"),
  },
  {
    id: "agfa_agfacolor_futura_400_plus",
    name: "Futura 400+",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_futura_400_plus.png"),
  },
  {
    id: "agfa_agfacolor_futura_ii_100_plus",
    name: "Futura II 100+",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_futura_ii_100_plus.png"),
  },
  {
    id: "agfa_agfacolor_futura_ii_200_plus",
    name: "Futura II 200+",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_futura_ii_200_plus.png"),
  },
  {
    id: "agfa_agfacolor_futura_ii_400_plus",
    name: "Futura II 400+",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_futura_ii_400_plus.png"),
  },
  {
    id: "agfa_agfacolor_hdc_100_plus",
    name: "Hdc 100+",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_hdc_100_plus.png"),
  },
  {
    id: "agfa_agfacolor_hdc_200_plus",
    name: "Hdc 200+",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_hdc_200_plus.png"),
  },
  {
    id: "agfa_agfacolor_hdc_400_plus",
    name: "Hdc 400+",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_hdc_400_plus.png"),
  },
  {
    id: "agfa_agfacolor_optima_ii_100",
    name: "Optima II 100",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_optima_ii_100.png"),
  },
  {
    id: "agfa_agfacolor_optima_ii_200",
    name: "Optima II 200",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_optima_ii_200.png"),
  },
  {
    id: "agfa_agfacolor_vista_050",
    name: "Vista 050",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_vista_050.png"),
  },
  {
    id: "agfa_agfacolor_vista_100",
    name: "Vista 100",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_vista_100.png"),
  },
  {
    id: "agfa_agfacolor_vista_200",
    name: "Vista 200",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_vista_200.png"),
  },
  {
    id: "agfa_agfacolor_vista_400",
    name: "Vista 400",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_vista_400.png"),
  },
  {
    id: "agfa_agfacolor_vista_800",
    name: "Vista 800",
    brand: "Agfa",
    assetSource: require("../../assets/luts/agfa_agfacolor_vista_800.png"),
  },

  // --- EASTMAN ---
  {
    id: "eastman_double_x_neg_4_min",
    name: "Double X (4m)",
    brand: "Eastman",
    assetSource: require("../../assets/luts/eastman_double_x_neg_4_min.png"),
  },
  {
    id: "eastman_double_x_neg_5_min",
    name: "Double X (5m)",
    brand: "Eastman",
    assetSource: require("../../assets/luts/eastman_double_x_neg_5_min.png"),
  },
  {
    id: "eastman_double_x_neg_6_min",
    name: "Double X (6m)",
    brand: "Eastman",
    assetSource: require("../../assets/luts/eastman_double_x_neg_6_min.png"),
  },
  {
    id: "eastman_double_x_neg_12_min",
    name: "Double X (12m)",
    brand: "Eastman",
    assetSource: require("../../assets/luts/eastman_double_x_neg_12_min.png"),
  },

  // --- FUJIFILM ---
  {
    id: "fujifilm_f_125",
    name: "F 125",
    brand: "Fujifilm",
    assetSource: require("../../assets/luts/fujifilm_f_125.png"),
  },
  {
    id: "fujifilm_f_250",
    name: "F 250",
    brand: "Fujifilm",
    assetSource: require("../../assets/luts/fujifilm_f_250.png"),
  },
  {
    id: "fujifilm_f_400",
    name: "F 400",
    brand: "Fujifilm",
    assetSource: require("../../assets/luts/fujifilm_f_400.png"),
  },
  {
    id: "fujifilm_fci",
    name: "FCI Digital",
    brand: "Fujifilm",
    assetSource: require("../../assets/luts/fujifilm_fci.png"),
  },
  {
    id: "fujifilm_fp2900z",
    name: "FP2900z Cam",
    brand: "Fujifilm",
    assetSource: require("../../assets/luts/fujifilm_fp2900z.png"),
  },

  // --- KODAK ---
  {
    id: "kodak_dscs_3151",
    name: "Dscs 3151",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_dscs_3151.png"),
  },
  {
    id: "kodak_dscs_3152",
    name: "Dscs 3152",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_dscs_3152.png"),
  },
  {
    id: "kodak_dscs_3153",
    name: "Dscs 3153",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_dscs_3153.png"),
  },
  {
    id: "kodak_dscs_3154",
    name: "Dscs 3154",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_dscs_3154.png"),
  },
  {
    id: "kodak_dscs_3155",
    name: "Dscs 3155",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_dscs_3155.png"),
  },
  {
    id: "kodak_dscs_3156",
    name: "Dscs 3156",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_dscs_3156.png"),
  },
  {
    id: "kodak_ektachrome_64",
    name: "Ektachrome 64",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_ektachrome_64.png"),
  },
  {
    id: "kodak_ektachrome_64t",
    name: "Ektachrome 64t",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_ektachrome_64t.png"),
  },
  {
    id: "kodak_ektachrome_100_plus",
    name: "Ektachrome 100+",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_ektachrome_100_plus.png"),
  },
  {
    id: "kodak_ektachrome_100",
    name: "Ektachrome 100",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_ektachrome_100.png"),
  },
  {
    id: "kodak_ektachrome_320t",
    name: "Ektachrome 320t",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_ektachrome_320t.png"),
  },
  {
    id: "kodak_ektachrome_400x",
    name: "Ektachrome 400x",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_ektachrome_400x.png"),
  },
  {
    id: "kodak_ektachrome_e100s",
    name: "Ektachrome E100s",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_ektachrome_e100s.png"),
  },
  {
    id: "kodak_gold_100",
    name: "Gold 100",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_gold_100.png"),
  },
  {
    id: "kodak_gold_200",
    name: "Gold 200",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_gold_200.png"),
  },
  {
    id: "kodak_kaf_2001",
    name: "Kaf 2001 Sensor",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_kaf_2001.png"),
  },
  {
    id: "kodak_kaf_3000",
    name: "Kaf 3000 Sensor",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_kaf_3000.png"),
  },
  {
    id: "kodak_kai_0311",
    name: "Kai 0311 Sensor",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_kai_0311.png"),
  },
  {
    id: "kodak_kai_0372",
    name: "Kai 0372 Sensor",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_kai_0372.png"),
  },
  {
    id: "kodak_kai_1010",
    name: "Kai 1010 Sensor",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_kai_1010.png"),
  },
  {
    id: "kodak_kodachrome_25",
    name: "Kodachrome 25",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_kodachrome_25.png"),
  },
  {
    id: "kodak_kodachrome_64",
    name: "Kodachrome 64",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_kodachrome_64.png"),
  },
  {
    id: "kodak_kodachrome_200",
    name: "Kodachrome 200",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_kodachrome_200.png"),
  },
  {
    id: "kodak_max_zoom_800",
    name: "Max Zoom 800",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_max_zoom_800.png"),
  },
  {
    id: "kodak_optura_981111_slrr",
    name: "Optura SLRR",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_optura_981111_slrr.png"),
  },
  {
    id: "kodak_optura_981111",
    name: "Optura 981111",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_optura_981111.png"),
  },
  {
    id: "kodak_optura_981113",
    name: "Optura 981113",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_optura_981113.png"),
  },
  {
    id: "kodak_optura_981114",
    name: "Optura 981114",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_optura_981114.png"),
  },
  {
    id: "kodak_porta_400nc",
    name: "Portra 400 NC",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_porta_400nc.png"),
  },
  {
    id: "kodak_porta_400vc",
    name: "Portra 400 VC",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_porta_400vc.png"),
  },
  {
    id: "kodak_porta_800",
    name: "Portra 800",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_porta_800.png"),
  },
  {
    id: "kodak_portra_100t",
    name: "Portra 100t",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_portra_100t.png"),
  },
  {
    id: "kodak_portra_160nc",
    name: "Portra 160 NC",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_portra_160nc.png"),
  },
  {
    id: "kodak_portra_160vc",
    name: "Portra 160 VC",
    brand: "Kodak",
    assetSource: require("../../assets/luts/kodak_portra_160vc.png"),
  },
];

export const CROP_RATIOS: RatioItem[] = [
  { id: "free", name: "Tự do", value: "free" },
  { id: "1_1", name: "1:1 Vuông", value: "1_1" },
  { id: "4_5", name: "4:5 Insta", value: "4_5" },
  { id: "3_4", name: "3:4 Classic", value: "3_4" },
  { id: "2_3", name: "2:3 Máy Phim", value: "2_3" },
  { id: "9_16", name: "9:16 Story", value: "9_16" },
];
