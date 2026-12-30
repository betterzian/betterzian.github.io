---
title: "Cournot Model of Oligopoly / Duopoly（古诺寡头模型）"
date: 2024-10-01
description: "Study notes on the n-firm Cournot oligopoly competition model (duopoly when n=2), profit maximization conditions, and corner-solution caveats."
category: "理论基础"
subcategory: "博弈论"
series: "Game Theory"
lang: "en"
tags:
  - "Cournot Model"
  - "Economics"
  - "Nash Equilibrium"
---

> **Overview**: Formal strategic-form setup of the $n$-firm Cournot oligopoly competition model (reducing to classic duopoly when $n = 2$), equilibrium profit-maximization conditions, and why first-order conditions alone fail at corner solutions ($q_i^* = 0$).

---

## 1. Model Setup: The $n$-ISP Bandwidth Competition Game

*(Note: A **duopoly** corresponds to $n = 2$ firms; the general $n$-firm formulation below is the **Cournot oligopoly** model. See also how Cournot competition motivates ordinal potential functions in [Potential Games](../potential-games/).)*

- $n$ ISPs offer bandwidth to customers.
- The cost to ISP $i$ of producing $q_i \ge 0$ units of bandwidth is $C_i(q_i)$, where $C_i$ is an increasing function.
- Bandwidth clears at a single market price $P(Q)$, where $Q = \sum_{j=1}^n q_j$ is total industry output and $P$ is a decreasing function (unless already zero).
- Given outputs $(q_1, \dots, q_n)$, ISP $i$'s revenue is $q_i P(q_1 + \dots + q_n)$, so its profit is:

$$
F_i(q_1, \dots, q_n) = q_i P(q_1 + \dots + q_n) - C_i(q_i)
$$

In strategic-form notation:
- **Players**: the $n$ ISPs.
- **Actions**: player $i$'s action is its non-negative output $q_i \ge 0$ (while $(q_1, \dots, q_n)$ is the joint action profile).
- **Utilities**: ISPs' preferences are represented by profits $F_1, \dots, F_n$.

---

## 2. Solving for Equilibrium and Corner-Solution Caveats

Every ISP $i$ maximizes $F_i(q_i, q_{-i})$ over $q_i \ge 0$. Solving via the first-order condition $\frac{\partial F_i}{\partial q_i} = 0$ requires verifying **differentiability**, an **interior optimum ($q_i > 0$)**, and **optimality** (e.g., concavity / second-order conditions), because a zero-output corner solution $q_i = 0$ can also be optimal.

> **Corner-Solution Counterexample**
> Let $P(Q) = \max(1 - Q, 0)$ and $C_i(q_i) = 2 q_i$ with all other firms producing $0$. This satisfies the monotonicity assumptions above, yet any positive output $q_i > 0$ yields a strict loss; the unique optimal output is $q_i^* = 0$, where the right derivative of profit at $0$ is $-1 < 0$.

---

## Quick Self-Check

1. **What distinguishes Cournot duopoly from general Cournot oligopoly?** Duopoly is the special case $n = 2$ firms; Cournot oligopoly generalizes quantity competition to $n$ firms sharing an inverse demand curve $P\!\left(\sum_{j=1}^n q_j\right)$.
2. **Why is setting $\frac{\partial F_i}{\partial q_i} = 0$ not always sufficient to find a Cournot Nash equilibrium?** It assumes differentiability, concavity/second-order sufficiency, and an interior solution ($q_i > 0$), overlooking boundary/corner equilibria such as $q_i^* = 0$ when marginal cost exceeds choke price.
