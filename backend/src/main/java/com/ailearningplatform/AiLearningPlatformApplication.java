package com.ailearningplatform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration;

@SpringBootApplication
public class AiLearningPlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiLearningPlatformApplication.class, args);
    }
}
