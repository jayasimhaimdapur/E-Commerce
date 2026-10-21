package com.ecommerce.api.service.impl;

import com.ecommerce.api.dto.PageResponse;
import com.ecommerce.api.dto.ProductRequestDto;
import com.ecommerce.api.dto.ProductResponseDto;
import com.ecommerce.api.entity.Product;
import com.ecommerce.api.exception.ResourceNotFoundException;
import com.ecommerce.api.repository.ProductRepository;
import com.ecommerce.api.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;

    @Autowired
    public ProductServiceImpl(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductResponseDto> getProducts(
            String category, 
            String keyword, 
            int page, 
            int size, 
            String sortBy, 
            String sortDirection) {

        // Validate and build Sort object
        Sort.Direction direction = "desc".equalsIgnoreCase(sortDirection) ? Sort.Direction.DESC : Sort.Direction.ASC;
        String sortProperty = (sortBy == null || sortBy.trim().isEmpty()) ? "id" : sortBy.trim();
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortProperty));

        boolean hasCategory = category != null && !category.trim().isEmpty() && !"all".equalsIgnoreCase(category.trim());
        boolean hasKeyword = keyword != null && !keyword.trim().isEmpty();

        Page<Product> productPage;

        if (hasCategory && hasKeyword) {
            productPage = productRepository.findByCategoryAndKeyword(category.trim(), keyword.trim(), pageable);
        } else if (hasCategory) {
            productPage = productRepository.findByCategoryIgnoreCase(category.trim(), pageable);
        } else if (hasKeyword) {
            productPage = productRepository.searchByKeyword(keyword.trim(), pageable);
        } else {
            productPage = productRepository.findAll(pageable);
        }

        Page<ProductResponseDto> dtoPage = productPage.map(ProductResponseDto::fromEntity);
        return PageResponse.of(dtoPage);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponseDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));
        return ProductResponseDto.fromEntity(product);
    }

    @Override
    public ProductResponseDto createProduct(ProductRequestDto requestDto) {
        Product product = new Product();
        product.setName(requestDto.getName().trim());
        product.setDescription(requestDto.getDescription().trim());
        product.setPrice(requestDto.getPrice());
        product.setCategory(requestDto.getCategory().trim());
        product.setImageUrl(requestDto.getImageUrl().trim());
        product.setStock(requestDto.getStock());

        Product savedProduct = productRepository.save(product);
        return ProductResponseDto.fromEntity(savedProduct);
    }

    @Override
    public ProductResponseDto updateProduct(Long id, ProductRequestDto requestDto) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));

        product.setName(requestDto.getName().trim());
        product.setDescription(requestDto.getDescription().trim());
        product.setPrice(requestDto.getPrice());
        product.setCategory(requestDto.getCategory().trim());
        product.setImageUrl(requestDto.getImageUrl().trim());
        product.setStock(requestDto.getStock());

        Product updatedProduct = productRepository.save(product);
        return ProductResponseDto.fromEntity(updatedProduct);
    }

    @Override
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));
        productRepository.delete(product);
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getAllCategories() {
        return productRepository.findDistinctCategories();
    }
}
