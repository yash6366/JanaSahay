import { describe, expect, it } from "vitest";
import { classifyRules, evaluateRule } from "./eligibility.js";
describe("deterministic eligibility rules",()=>{
 it("handles income bounds and age comparisons",()=>{expect(evaluateRule("income","LTE",250000,{income:200000})).toBe("MATCH");expect(evaluateRule("age","GTE",18,{age:17})).toBe("FAIL")});
 it("reports missing profile values",()=>expect(evaluateRule("district","EQ","Mysuru",{})).toBe("MISSING"));
 it("supports safe membership and ranges",()=>{expect(evaluateRule("state","IN",["Karnataka","Goa"],{state:"Karnataka"})).toBe("MATCH");expect(evaluateRule("income","BETWEEN",[100,200],{income:150})).toBe("MATCH")});
 it("never runs arbitrary operators",()=>expect(evaluateRule("x","EXEC",{}, {x:1})).toBe("FAIL"));
 it("classifies mandatory failures and missing data",()=>{expect(classifyRules([{result:"MATCH"},{result:"FAIL"}])).toBe("NOT_ELIGIBLE");expect(classifyRules([{result:"MATCH"},{result:"MISSING"}])).toBe("NEEDS_MORE_INFORMATION");expect(classifyRules([{result:"MATCH"}])).toBe("ELIGIBLE");expect(classifyRules([])).toBe("NEEDS_MORE_INFORMATION")});
});
