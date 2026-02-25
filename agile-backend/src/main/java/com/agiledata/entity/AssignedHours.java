package com.agiledata.entity;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class AssignedHours {
    private String responsiblePerson;
    private BigDecimal assignedHours;
}