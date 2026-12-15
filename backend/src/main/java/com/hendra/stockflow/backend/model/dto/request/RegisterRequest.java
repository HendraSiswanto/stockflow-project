package com.hendra.stockflow.backend.model.dto.request;

import lombok.Data;

@Data
public class RegisterRequest {
    private String username;
    private String password;
    private String fullName;
    private String role; // Opsional, default "KASIR" jika kosong
}
