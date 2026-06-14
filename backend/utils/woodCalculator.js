/**
 * Wood Calculator Utility
 * Calculates required wood quantities for roof construction
 * based on house plan dimensions (length and width in meters)
 */

const WOOD_COMPONENTS = {
  underwood: {
    label: 'Underwood (යටි බෝඩ)',
    woodOptions: ['Actoniya Wood', 'Sapu Wood'],
    unit: 'pieces',
  },
  beams: {
    label: 'Beams (බීම්)',
    woodOptions: ['Kempas Wood'],
    unit: 'pieces',
  },
  rafters: {
    label: 'Rafters (රාෆ්ටර්)',
    woodOptions: ['Kempas Wood'],
    unit: 'pieces',
  },
  polesOfTwo: {
    label: 'Poles of Two (දෙකට කණු)',
    woodOptions: ['Mahogany Wood', 'Lunumidella Wood', 'Sapu Wood'],
    unit: 'pieces',
  },
  woodUnderTops: {
    label: 'Wood Under the Tops (කොනේ යට)',
    woodOptions: ['Actoniya Wood'],
    unit: 'pieces',
  },
  kurupa: {
    label: 'Kurupa (කූරුප)',
    woodOptions: ['Mahogany Wood', 'Kempas Wood'],
    unit: 'pieces',
  },
};

/**
 * Calculate required quantities for each roof component
 * @param {number} length - House length in meters
 * @param {number} width - House width in meters
 * @returns {Object} requirements per component
 */
function calculateWoodRequirements(length, width) {
  const L = parseFloat(length);
  const W = parseFloat(width);

  const quantities = {
    beams: Math.ceil(L / 1.2),
    rafters: Math.ceil((L / 0.6) * 2),
    underwood: Math.ceil((L * W) / 0.15),
    polesOfTwo: Math.ceil(L / 1.8) * 2,
    woodUnderTops: Math.ceil(W / 0.6) * 2,
    kurupa: Math.ceil(L / 2.4),
  };

  const requirements = [];

  for (const [key, component] of Object.entries(WOOD_COMPONENTS)) {
    requirements.push({
      componentKey: key,
      componentLabel: component.label,
      requiredQty: quantities[key],
      unit: component.unit,
      woodOptions: component.woodOptions,
    });
  }

  return requirements;
}

module.exports = { calculateWoodRequirements, WOOD_COMPONENTS };
