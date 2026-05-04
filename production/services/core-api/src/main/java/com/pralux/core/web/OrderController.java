package com.pralux.core.web;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class OrderController {

  @PostMapping("/api/orders")
  @ResponseStatus(HttpStatus.CREATED)
  public Map<String, Object> create(@RequestBody OrderRequest request) {
    return Map.of(
      "orderId", "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
      "table", request.table(),
      "status", "PENDING_PAYMENT",
      "createdAt", Instant.now().toString()
    );
  }

  record OrderRequest(String table, String note) {}
}
