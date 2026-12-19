import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
// Existing package is CommonJS; import this standalone ES module as source.
const source = await readFile(new URL('../src/js/fn/nutrientCalculation.js',import.meta.url),'utf8');
const { nutrientFields,calculateAmount,totalAmount,percentage,validWeight } = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const data=JSON.parse(await readFile(new URL('../src/data/nutritions-bilingual.json',import.meta.url),'utf8'));
const [milk,beef,rice]=data;
const energy=nutrientFields[0], protein=nutrientFields[1], calcium=nutrientFields[4];
test('200 g milk scales energy',()=>assert.equal(calculateAmount(milk,energy,200),122));
test('multiple foods sum correctly',()=>assert.equal(totalAmount([{food:milk,weight:200},{food:beef,weight:100}],energy),372));
test('total protein',()=>assert.equal(totalAmount([{food:milk,weight:200},{food:beef,weight:100}],protein),32.4));
test('missing nutrient remains missing',()=>assert.equal(totalAmount([{food:milk,weight:100}],calcium),null));
test('zero is a valid measured value',()=>assert.equal(calculateAmount(beef,nutrientFields[3],100),0));
test('invalid weights rejected',()=>{for(const n of [0,-1,'',Infinity,NaN])assert.equal(validWeight(n),false)});
test('synthetic micronutrient test (not a real food)',()=>assert.equal(calculateAmount({minerals:{'Calcium (mg)':10}},calcium,200),20));
test('reference percent and missing reference',()=>{assert.equal(percentage(50,200),25);assert.equal(percentage(50,null),null)});
