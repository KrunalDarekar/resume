SRC ?= resumes/base/resume.tex
OUT_DIR ?= build

.PHONY: compile clean resume dashboard

compile:
	./scripts/compile.sh "$(SRC)" "$(OUT_DIR)"

resume: compile

clean:
	rm -rf build/*

dashboard:
	node scripts/dashboard-server.js
