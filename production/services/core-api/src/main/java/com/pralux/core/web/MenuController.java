package com.pralux.core.web;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MenuController {

  @GetMapping("/api/menu")
  public List<MenuDto> menu() {
    return List.of(
      new MenuDto("latte", "Iced Latte", "Coffee", 47000),
      new MenuDto("croissant", "Butter Croissant", "Breakfast", 28000),
      new MenuDto("carbonara", "Pasta Carbonara", "Main Course", 112000),
      new MenuDto("matcha", "Matcha Cloud", "Dessert", 52000)
    );
  }

  record MenuDto(String id, String name, String category, int price) {}
}
