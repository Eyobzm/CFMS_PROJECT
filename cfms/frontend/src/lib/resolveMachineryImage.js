import {
  EQUIPMENT_IMAGES,
  MACHINE_IMAGES,
  MAKE_IMAGES,
  MAKE_MODEL_IMAGES,
} from '@/lib/machineryImages'

const CATEGORY_ALIASES = {
  'Dump Truck': 'Truck',
  'Wheel Loader': 'Loader',
}

function normalizeCategory(category) {
  if (!category) return 'default'
  const trimmed = String(category).trim()
  return CATEGORY_ALIASES[trimmed] || trimmed
}

function normalizeMake(make) {
  return String(make || '').trim().toLowerCase()
}

function normalizeModel(model) {
  return String(model || '').trim().toLowerCase()
}

function categoryMakeImage(category, make) {
  if (category === 'Bulldozer' && (make === 'caterpillar' || make === 'cat')) {
    return '/machinery/bulldozer-caterpillar.jpg'
  }
  if (category === 'Excavator' && (make === 'caterpillar' || make === 'cat')) {
    return '/machinery/excavator-caterpillar.jpg'
  }
  if (category === 'Excavator' && make === 'hitachi') {
    return '/machinery/excavator-hitachi.jpg'
  }
  if (category === 'Truck' && make === 'isuzu') {
    return '/machinery/truck-isuzu-fvz.jpg'
  }
  if (category === 'Truck' && (make === 'mercedes-benz' || make === 'mercedes')) {
    return '/machinery/truck-mercedes.jpg'
  }
  if (category === 'Truck' && make === 'dsa') {
    return '/machinery/truck-dsa100.jpg'
  }
  if (category === 'Grader' && make === 'volvo') {
    return '/machinery/grader-volvo.jpg'
  }
  if (category === 'Loader' && make === 'komatsu') {
    return '/machinery/loader-komatsu.jpg'
  }
  if (category === 'Backhoe' && make === 'jcb') {
    return '/machinery/backhoe-jcb.jpg'
  }
  if (category === 'Crane' && make === 'liebherr') {
    return '/machinery/crane-liebherr.jpg'
  }
  if (category === 'Forklift' && make === 'toyota') {
    return '/machinery/forklift-toyota.jpg'
  }
  return null
}

function resolveImage(item) {
  if (!item) return MACHINE_IMAGES.default

  if (item.Equipment_Code && EQUIPMENT_IMAGES[item.Equipment_Code]) {
    return EQUIPMENT_IMAGES[item.Equipment_Code]
  }

  const make = normalizeMake(item.Make)
  const model = normalizeModel(item.Model)
  const category = normalizeCategory(item.Category)

  if (make && model) {
    const exactKey = `${make}|${model}`
    if (MAKE_MODEL_IMAGES[exactKey]) return MAKE_MODEL_IMAGES[exactKey]
  }

  const byCategoryMake = categoryMakeImage(category, make)
  if (byCategoryMake) return byCategoryMake

  if (make) {
    const makeOnlyKey = `${make}|`
    if (MAKE_MODEL_IMAGES[makeOnlyKey]) return MAKE_MODEL_IMAGES[makeOnlyKey]

    const makeLabel = item.Make?.trim()
    if (makeLabel && MAKE_IMAGES[makeLabel]) return MAKE_IMAGES[makeLabel]
  }

  return MACHINE_IMAGES[category] || MACHINE_IMAGES.default
}

export default resolveImage
export { normalizeCategory, resolveImage }
