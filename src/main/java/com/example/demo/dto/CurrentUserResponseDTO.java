
package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CurrentUserResponseDTO {

    private Integer id;
    private String name;
    private String email;
    private String phoneNumber;
    private String role;
}
