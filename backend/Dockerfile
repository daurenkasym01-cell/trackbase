FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
COPY data/spotify.db /app/data/spotify.db
ENV SPOTIFY_DB=/app/data/spotify.db
ENV JAVA_TOOL_OPTIONS="-Xmx300m"
EXPOSE 8000
CMD ["java", "-jar", "app.jar"]
