package com.hendra.stockflow.backend.model.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "app_users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password; // Menyimpan hasil hash BCrypt

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String role; // "ADMIN" atau "KASIR"
}
