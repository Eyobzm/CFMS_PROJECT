export const COMPANY = {
  name: 'Abraham Mulugeta Excavation and Machinery Rent',
  shortName: 'AME Machinery',
  brandSubtitle: 'Excavation & Fleet',
  tagline: 'Modern construction solutions, heavy machinery, and project support.',
  email: 'eyobwondimu1996@gmail.com',
  phone: '+251 941 259 511',
  address: 'Bole Road, Addis Ababa, Ethiopia',
  hours: 'Mon – Sat: 7:00 AM – 6:00 PM',
}

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1600&q=80'

export const ABOUT_IMAGE =
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=80'

export const SERVICES = [
  {
    title: 'Construction Equipment Rental',
    description: 'Excavators, loaders, bulldozers, dump trucks, and attachments for any project scale.',
    icon: 'Truck',
    image: '/services/rental.jpg',
  },
  {
    title: 'Heavy Machinery Sales',
    description: 'Quality used and new machinery with full documentation and after-sales support.',
    icon: 'ShoppingCart',
    image: '/services/sales.jpg',
  },
  {
    title: 'Maintenance & Repair',
    description: 'Preventive maintenance, breakdown repair, and genuine parts for all fleet categories.',
    icon: 'Wrench',
    image: '/services/maintenance.jpg',
  },
  {
    title: 'Project Support Services',
    description: 'Skilled operators, site logistics, and equipment deployment for infrastructure projects.',
    icon: 'HardHat',
    image: '/services/support.jpg',
  },
]

/** Re-export brand-specific machinery image maps */
export {
  MACHINE_IMAGES,
  EQUIPMENT_IMAGES,
  MAKE_MODEL_IMAGES,
  MAKE_IMAGES,
} from './machineryImages'

export const MACHINE_TYPES = [
  'Excavator', 'Dump Truck', 'Wheel Loader', 'Bulldozer', 'Grader', 'Backhoe', 'Crane', 'Forklift', 'Attachment',
]

export const ROLE_HOME = {
  Heavy_Operator: '/attendance/clock-in',
  Light_Driver: '/attendance/clock-in',
  Admin: '/dashboard',
  Site_Manager: '/dashboard',
  Supervisor: '/dashboard',
  Mechanic: '/maintenance',
  Accountant: '/finance',
}
