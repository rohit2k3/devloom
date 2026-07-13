import { Metadata } from "next"
import { EcommerceClient } from "./ecommerce-client"

export const metadata: Metadata = {
  alternates: { canonical: "/dummy-apis/e-commerce-dummy-api" },
  title: "Free E-Commerce Dummy API for Testing | DevLoom",
  description: "Free REST API with mock data for e-commerce stores. Includes endpoints for products, users, carts, and orders. Perfect for testing and prototyping.",
  keywords: ["dummy api", "mock api", "ecommerce api", "fake store api", "json api", "rest api testing"],
}

export default function EcommerceApiPage() {
  return <EcommerceClient />
}
