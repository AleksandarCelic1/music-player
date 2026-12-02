package enums;

public enum ResponseMessages {

    DIRECTORY_NOT_FOUND("Directory not found");

    private final String message;

    private ResponseMessages(String message) {
        this.message = message;
    }

    public String getMessage() {
        return this.message;
    }
}
