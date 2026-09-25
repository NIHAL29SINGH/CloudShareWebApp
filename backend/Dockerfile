# --------- Stage 1: Build the application ---------
FROM maven:3.9.6-eclipse-temurin-21 AS builder

WORKDIR /app

# Copy Maven configuration first
COPY pom.xml .

# Download dependencies
RUN mvn dependency:go-offline

# Copy application source
COPY src ./src

# Build the Spring Boot JAR
RUN mvn clean package -DskipTests

# --------- Stage 2: Run the application ---------
FROM eclipse-temurin:21-jdk-jammy

WORKDIR /app

# Copy the generated JAR from builder
COPY --from=builder /app/target/*.jar app.jar

# Spring Boot port
EXPOSE 8080

# Start application
ENTRYPOINT ["java", "-jar", "app.jar"]