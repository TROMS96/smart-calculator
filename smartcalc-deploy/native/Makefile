CC      = gcc
CFLAGS  = -Wall -O2 -lm
LEX     = flex
YACC    = bison

TARGET  = smartcalc
OBJS    = calc.tab.o lex.yy.o

.PHONY: all clean run

all: $(TARGET)

$(TARGET): $(OBJS)
	$(CC) -o $@ $(OBJS) $(CFLAGS)

calc.tab.c calc.tab.h: calc.y
	$(YACC) -d -o calc.tab.c calc.y

lex.yy.c: calc.l calc.tab.h
	$(LEX) -o lex.yy.c calc.l

%.o: %.c
	$(CC) -c $(CFLAGS) $<

clean:
	rm -f $(TARGET) $(OBJS) lex.yy.c calc.tab.c calc.tab.h

run: $(TARGET)
	./$(TARGET)
