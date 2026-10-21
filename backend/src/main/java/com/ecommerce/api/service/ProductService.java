package com.ecommerce.api.service;

import com.ecommerce.api.dto.PageResponse;
import com.ecommerce.api.dto.ProductRequestDto;
import com.ecommerce.api.dto.ProductResponseDto;

import java.util.List;

public interface ProductService {

    /**
     * Get products with optional category filtering, keyword search, and pagination.
     */
    PageResponse<ProductResponseDto> getProducts(
            String category, 
            String keyword, 
            int page, 
            int size, 
            String sortBy, 
            String sortDirection);

    /**
     * Get single product by primary key id.
     */
    ProductResponseDto getProductById(Long id);

    /**
     * Create a new product (Admin).
     */
    ProductResponseDto createProduct(ProductRequestDto requestDto);

    /**
     * Update an existing product (Admin).
     */
    ProductResponseDto updateProduct(Long id, ProductRequestDto requestDto);

    /**
     * Delete a product by id (Admin).
     */
    void deleteProduct(Long id);

    /**
     * Retrieve all distinct categories.
     */
    List<String> getAllCategories();
}
