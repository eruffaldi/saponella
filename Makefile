IMAGE_NAME = saponella
BUILD_DIR  = dist

.PHONY: all check test dev build clean

all: build

check:
	docker build --target base -t $(IMAGE_NAME):base .
	docker run --rm $(IMAGE_NAME):base npm run check

test:
	docker build --target test -t $(IMAGE_NAME):test .

dev:
	docker build --target dev -t $(IMAGE_NAME):dev .
	docker run --rm -it -v $(PWD)/src:/app/src -p 3000:3000 $(IMAGE_NAME):dev

build: test
	@mkdir -p $(BUILD_DIR)
	docker build --target builder -t $(IMAGE_NAME):build .
	docker run --rm -v $(PWD)/$(BUILD_DIR):/app/dist $(IMAGE_NAME):build npm run package
	@echo "Artefatto: $(BUILD_DIR)/saponella.html"

clean:
	rm -rf $(BUILD_DIR) node_modules
	docker rmi -f $(IMAGE_NAME):base $(IMAGE_NAME):test $(IMAGE_NAME):build $(IMAGE_NAME):dev 2>/dev/null || true
