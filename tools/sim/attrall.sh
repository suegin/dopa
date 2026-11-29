#!/bin/bash
# usage: attrall.sh SNAP RARITY LV N OUT
SN=$1;R=$2;LV=$3;N=$4;OUT=$5
rm -f $OUT
for a in none fever combo crit slot color blast; do
  (timeout 1800 python3 "$(dirname "$0")/../run.py" "$(dirname "$0")/attr2.py" $SN $a $R $LV $N >> $OUT 2>&1) &
done
wait
