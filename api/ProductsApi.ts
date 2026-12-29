import { type APIRequestContext } from '@playwright/test';
import { readResult, type ApiResult } from './apiResult';

// One product as the API returns it
export type Product = {
  id: number;
  name: string;
  price: string; // e.g. 'Rs. 500': the same text the shop shows
  brand: string;
  category: {
    usertype: { usertype: string }; // 'Women', 'Men' or 'Kids'
    category: string;               // e.g. 'Tops'
  };
};

export type Brand = { id: number; brand: string };

// Client for the read-only catalogue endpoints. Like AccountApi: it knows HOW to call them,
// and the test decides what the right answer is.
export class ProductsApi {
  constructor(private readonly request: APIRequestContext) {}

  async getProducts(): Promise<ApiResult & { products?: Product[] }> {
    const response = await this.request.get('/api/productsList');
    return readResult(response, 'productsList');
  }

  async getBrands(): Promise<ApiResult & { brands?: Brand[] }> {
    const response = await this.request.get('/api/brandsList');
    return readResult(response, 'brandsList');
  }

  async searchProducts(term: string): Promise<ApiResult & { products?: Product[] }> {
    const response = await this.request.post('/api/searchProduct', { form: { search_product: term } });
    return readResult(response, 'searchProduct');
  }
}
