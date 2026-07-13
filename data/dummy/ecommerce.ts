export interface DummyProduct {
  id: number
  title: string
  description: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand: string
  category: string
  thumbnail: string
  images: string[]
}

export interface DummyCategory {
  id: string
  name: string
  slug: string
}

export interface DummyUser {
  id: number
  firstName: string
  lastName: string
  email: string
  username: string
  image: string
}

export interface DummyCart {
  id: number
  userId: number
  products: {
    id: number
    quantity: number
  }[]
  total: number
}

export interface DummyOrder {
  id: number
  userId: number
  cartId: number
  totalAmount: number
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  shippingAddress: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  createdAt: string
}

export const dummyCategories: DummyCategory[] = [
  { id: "1", name: "Smartphones", slug: "smartphones" },
  { id: "2", name: "Laptops", slug: "laptops" },
  { id: "3", name: "Fragrances", slug: "fragrances" },
  { id: "4", name: "Skincare", slug: "skincare" },
  { id: "5", name: "Groceries", slug: "groceries" },
]

export const dummyUsers: DummyUser[] = [
  { id: 1, firstName: "John", lastName: "Doe", email: "john.doe@example.com", username: "johndoe", image: "https://i.pravatar.cc/150?u=1" },
  { id: 2, firstName: "Jane", lastName: "Smith", email: "jane.smith@example.com", username: "janesmith", image: "https://i.pravatar.cc/150?u=2" },
  { id: 3, firstName: "Michael", lastName: "Johnson", email: "michael.j@example.com", username: "michaelj", image: "https://i.pravatar.cc/150?u=3" },
  { id: 4, firstName: "Emily", lastName: "Davis", email: "emily.d@example.com", username: "emilyd", image: "https://i.pravatar.cc/150?u=4" },
  { id: 5, firstName: "William", lastName: "Brown", email: "william.b@example.com", username: "williamb", image: "https://i.pravatar.cc/150?u=5" },
]

export const dummyProducts: DummyProduct[] = [
  {
    id: 1,
    title: "iPhone 15 Pro",
    description: "The latest iPhone 15 Pro with a titanium design, A17 Pro chip, and a more advanced 48MP Main camera system.",
    price: 999,
    discountPercentage: 10.5,
    rating: 4.8,
    stock: 45,
    brand: "Apple",
    category: "smartphones",
    thumbnail: "https://placehold.co/400x400?text=iPhone+15+Pro",
    images: ["https://placehold.co/800x800?text=iPhone+15+Pro+1", "https://placehold.co/800x800?text=iPhone+15+Pro+2"]
  },
  {
    id: 2,
    title: "Samsung Galaxy S24 Ultra",
    description: "Samsung's flagship phone with AI features, titanium frame, and a massive 200MP camera.",
    price: 1299,
    discountPercentage: 5.0,
    rating: 4.7,
    stock: 30,
    brand: "Samsung",
    category: "smartphones",
    thumbnail: "https://placehold.co/400x400?text=Galaxy+S24+Ultra",
    images: ["https://placehold.co/800x800?text=Galaxy+S24+Ultra+1"]
  },
  {
    id: 3,
    title: "MacBook Pro 16-inch (M3 Max)",
    description: "The most advanced Mac ever built for professionals, featuring the M3 Max chip.",
    price: 3499,
    discountPercentage: 0,
    rating: 4.9,
    stock: 15,
    brand: "Apple",
    category: "laptops",
    thumbnail: "https://placehold.co/400x400?text=MacBook+Pro+16",
    images: ["https://placehold.co/800x800?text=MacBook+Pro+16+1"]
  },
  {
    id: 4,
    title: "Dell XPS 15",
    description: "A premium 15-inch laptop with stunning OLED display and powerful performance.",
    price: 1899,
    discountPercentage: 12.0,
    rating: 4.5,
    stock: 60,
    brand: "Dell",
    category: "laptops",
    thumbnail: "https://placehold.co/400x400?text=Dell+XPS+15",
    images: ["https://placehold.co/800x800?text=Dell+XPS+15+1"]
  },
  {
    id: 5,
    title: "Chanel No. 5",
    description: "The classic and iconic Chanel perfume for women.",
    price: 135,
    discountPercentage: 5,
    rating: 4.9,
    stock: 120,
    brand: "Chanel",
    category: "fragrances",
    thumbnail: "https://placehold.co/400x400?text=Chanel+No.+5",
    images: ["https://placehold.co/800x800?text=Chanel+No.+5+1"]
  },
  {
    id: 6,
    title: "Dior Sauvage",
    description: "A radically fresh composition for men, raw and noble at once.",
    price: 110,
    discountPercentage: 15,
    rating: 4.7,
    stock: 200,
    brand: "Dior",
    category: "fragrances",
    thumbnail: "https://placehold.co/400x400?text=Dior+Sauvage",
    images: ["https://placehold.co/800x800?text=Dior+Sauvage+1"]
  },
  {
    id: 7,
    title: "CeraVe Hydrating Facial Cleanser",
    description: "A gentle face wash with hyaluronic acid and ceramides.",
    price: 15,
    discountPercentage: 0,
    rating: 4.6,
    stock: 500,
    brand: "CeraVe",
    category: "skincare",
    thumbnail: "https://placehold.co/400x400?text=CeraVe+Cleanser",
    images: ["https://placehold.co/800x800?text=CeraVe+Cleanser+1"]
  },
  {
    id: 8,
    title: "Organic Bananas",
    description: "Fresh and organic bananas sold by the bunch.",
    price: 3,
    discountPercentage: 0,
    rating: 4.5,
    stock: 1000,
    brand: "Local Farm",
    category: "groceries",
    thumbnail: "https://placehold.co/400x400?text=Bananas",
    images: ["https://placehold.co/800x800?text=Bananas+1"]
  },
  {
    id: 9,
    title: "Google Pixel 8 Pro",
    description: "Google's smartest phone yet with advanced AI and the best Pixel camera.",
    price: 999,
    discountPercentage: 20,
    rating: 4.6,
    stock: 80,
    brand: "Google",
    category: "smartphones",
    thumbnail: "https://placehold.co/400x400?text=Pixel+8+Pro",
    images: ["https://placehold.co/800x800?text=Pixel+8+Pro+1"]
  },
  {
    id: 10,
    title: "Lenovo ThinkPad X1 Carbon Gen 11",
    description: "The ultimate business laptop with legendary keyboard and durability.",
    price: 1699,
    discountPercentage: 25,
    rating: 4.7,
    stock: 50,
    brand: "Lenovo",
    category: "laptops",
    thumbnail: "https://placehold.co/400x400?text=ThinkPad+X1+Carbon",
    images: ["https://placehold.co/800x800?text=ThinkPad+X1+Carbon+1"]
  }
]

export const dummyCarts: DummyCart[] = [
  {
    id: 1,
    userId: 1,
    products: [
      { id: 1, quantity: 2 },
      { id: 5, quantity: 1 }
    ],
    total: 2133
  },
  {
    id: 2,
    userId: 2,
    products: [
      { id: 3, quantity: 1 },
      { id: 7, quantity: 3 }
    ],
    total: 3544
  }
]

export const dummyOrders: DummyOrder[] = [
  {
    id: 101,
    userId: 1,
    cartId: 1,
    totalAmount: 2133,
    status: "delivered",
    shippingAddress: {
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      country: "USA"
    },
    createdAt: "2024-03-10T10:30:00Z"
  },
  {
    id: 102,
    userId: 2,
    cartId: 2,
    totalAmount: 3544,
    status: "processing",
    shippingAddress: {
      street: "456 Oak Ave",
      city: "San Francisco",
      state: "CA",
      zipCode: "94102",
      country: "USA"
    },
    createdAt: "2024-03-12T14:45:00Z"
  }
]
