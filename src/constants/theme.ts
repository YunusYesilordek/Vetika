export const COLORS = {
  primary: '#16ACBD',     // Ana tema rengi (turkuaz)
  secondary: '#1BC6D9',   // İkincil renk (açık turkuaz)
  background: '#FFFFFF',  // Arka plan rengi (beyaz)
  card: '#F8FEFF',        // Kart arka plan rengi (beyaz)
  text: '#2C3E50',       // Ana metin rengi (koyu gri)
  textLight: '#7F8C8D',  // İkincil metin rengi (gri)
  border: '#E2F7F7',     // Kenarlık rengi (açık turkuaz)
  placeholder: '#E9ECEF',
  success: '#2ECC71',    // Başarı rengi (yeşil)
  error: '#DC3545',      // Hata rengi (kırmızı)
  warning: '#F1C40F',    // Uyarı rengi (sarı)
  info: '#17A2B8',
  disabled: '#ADB5BD',
  white: '#FFFFFF',      // Beyaz
  black: '#000000',
  transparent: 'transparent',
  overlay: 'rgba(0, 0, 0, 0.5)',
  galleryButton: '#F8F9FA',
  cameraButton: '#F8F9FA',
  danger: '#FF6B6B',      // Silme butonu için kırmızı renk
  primaryLight: '#E0FFFF', // Çok açık turkuaz
  primaryDark: '#0E8A98', // Koyu turkuaz
};

export const FONTS = {
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  semiBold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
  light: 'Poppins-Light',
};

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const FONT_STYLES = {
  h1: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZES.xxxl,
  },
  h2: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZES.xxl,
  },
  h3: {
    fontFamily: FONTS.semiBold,
    fontSize: FONT_SIZES.xl,
  },
  body1: {
    fontFamily: FONTS.regular,
    fontSize: FONT_SIZES.md,
  },
  body2: {
    fontFamily: FONTS.regular,
    fontSize: FONT_SIZES.sm,
  },
  caption: {
    fontFamily: FONTS.light,
    fontSize: FONT_SIZES.xs,
  },
  button: {
    fontFamily: FONTS.medium,
    fontSize: FONT_SIZES.md,
  },
};

export const SIZES = {
  base: 8,
  small: 12,
  font: 14,
  medium: 16,
  large: 18,
  extraLarge: 24,
  radius: 10,
};

export const SHADOWS = {
  small: {
    shadowColor: '#16ACBD',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  medium: {
    shadowColor: '#16ACBD',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6.27,
    elevation: 5,
  },
  large: {
    shadowColor: '#16ACBD',
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.2,
    shadowRadius: 9.11,
    elevation: 8,
  },
}; 