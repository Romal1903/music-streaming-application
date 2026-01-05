package com.internship.musicstreaming.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
}