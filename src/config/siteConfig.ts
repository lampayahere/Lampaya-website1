/**
 * Centralized Site & Social Media Configuration for LAMPAYA
 * All social media links, WhatsApp numbers, and official contact details
 * are managed here and automatically propagate across the entire website.
 */

export const SITE_CONFIG = {
  brand: {
    name: 'LAMPAYA',
    tagline: 'Where Brands Find Their Light.',
    formula: 'Light + Path + Maya (Creative Imagination)',
    interpretation: 'A creative force that illuminates the path for brands.',
    mission: 'LAMPAYA is a Pan-India creative and brand-building partner helping businesses illuminate their identity through technology, creativity and meaningful experiences.',
    panIndiaStatement: 'LAMPAYA is rooted locally, connected nationwide and driven by creativity.',
  },
  
  // Official Social Media & Contact URLs (Editable from this single source)
  social: {
    instagram: 'https://www.instagram.com/lampaya_official?mdxt=MXB1aHkycHQxNGh1dg==',
    linkedin: 'https://www.linkedin.com/company/lampaya/',
    youtube: 'https://youtube.com/@insideindiafiles?si=BeUdFCAuHXBd8MHu',
    whatsappNumber: '916394509536',
    whatsappDefaultMessage: 'Hello LAMPAYA! I visited your website and would like to discuss a project or business collaboration.',
    whatsappUrl: 'https://wa.me/916394509536?text=Hello%20LAMPAYA!%20I%20visited%20your%20website%20and%20would%20like%20to%20discuss%20a%20project%20or%20business%20collaboration.',
    email: 'lampayaofficial@gmail.com',
    servicesEmail: 'lampaya.services@gmail.com',
    displayPhone: '+91 63945 09536',
  },

  // Operational Footprint
  presence: {
    physicalHubs: [
      { name: 'Varanasi', role: 'Origin & Bespoke Merchandise Hub' },
      { name: 'Lucknow', role: 'Digital Experience & Technology Center' },
      { name: 'Prayagraj', role: 'Brand Activation & Event Production Hub' }
    ],
    serviceReach: 'Across All 28 States & 8 Union Territories of India',
    summary: 'Physical Operational Hubs in Varanasi, Lucknow and Prayagraj · Creative & Digital Reach Across India'
  }
};

/**
 * Helper to build custom WhatsApp click-to-chat links
 */
export const getWhatsAppUrl = (customMessage?: string): string => {
  const msg = customMessage || SITE_CONFIG.social.whatsappDefaultMessage;
  return `https://wa.me/${SITE_CONFIG.social.whatsappNumber}?text=${encodeURIComponent(msg)}`;
};
