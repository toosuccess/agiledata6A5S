package com.agiledata.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("敏捷数据平台API")
                        .version("1.0")
                        .description("敏捷数据平台后端API接口文档")
                        .contact(new Contact()
                                .name("敏捷数据平台")
                                .url("https://www.agiledata.com")
                                .email("contact@agiledata.com"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")));
    }
}