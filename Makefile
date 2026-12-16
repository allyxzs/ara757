.PHONY: build test demo validar exemplo grafico serve assets check clean

build:
	./bin/ara757 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara757 demo

validar:
	./bin/ara757 validar exemplo/openapi.json || test $$? -eq 2

exemplo:
	./bin/ara757 exemplo Produto

grafico:
	./bin/ara757 grafico > assets/grafico.svg

serve:
	./bin/ara757 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara757 grafico > /tmp/ara757-grafico-check.svg
	diff assets/grafico.svg /tmp/ara757-grafico-check.svg
	./bin/ara757 demo > /dev/null

clean:
	rm -rf node_modules dist
