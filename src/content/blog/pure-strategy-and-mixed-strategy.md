---
title: "Pure Strategy and Mixed Strategy（纯策略与混合策略）"
date: 2024-10-01
description: "Notes on strategic-form games, dominant strategies, pure and mixed Nash equilibria, and coordination games."
series: "Game Theory"
lang: "en"
tags:
  - "Game Theory"
  - "Nash Equilibrium"
---

including: Pure Strategy and Mixed Strategy

Game Theory（博弈论）
=====

study  on the situation on which multiple participants interact or affect on each other's outcome.

***Assumptions:***

- The payoff for a player should capture all rewards

- Players know all possible strategies and payoffs to other players (not always true)

- Players are rational
  - Try to maximum their own payoff.
  - succeed in picking the optimal strategy.



## Pure strategy（纯策略）

### Situation in which players have a dominant strategy

***Example:*** The prisoner's dilemma:

- if neither confesses, both get 1year sentence
- if one confesses, other person get 10 years
- if both confess, 4 years in prison each.

![image-pure1](/images/posts/image-pure1.png)

***Behavior:***

- Each player has a strictly dominant strategy. (**confess**)

- not matter what your parter does, you should insist on **confessing**.
- but both could be better off.(**not confess**)

***Formal definition:***

- Player 1 chooses strategy $S$.

- Player 2 chooses strategy $T$.
- Payoff to player $i$ given $S$,$T$ is $P_i(S,T)$
- ***Def:*** $S$ is a **best response** to $T$ for player 1 if $P_1(S,T) \geq P_1(S',T)$ for all strategies $S'$ of player 1.
- $S$ is a **strict best response** to $T$ when $P_1(S,T) > P_1(S',T)$ for all other strategies $S' \neq S$ of player 1.



### Situation in which players don't have a dominant strategy

![image-pure2](/images/posts/image-pure2.png)

Player 1's A is the best response to player 2's A.

Player 1's B is the best response to player 2's B.

Player 1's C is the best response to player 2's C.



### Equilibrium concept（纳什均衡）

***Def:*** For strategy $S$ by player 1 and $T$ by player 2, the pair $(S,T)$ is a Nash equilibrium if $S$ is a best response to $T$, and $T$ is a best response to $S$. 

- No player wants to unilaterally (done only by one player) deviate to an alternative strategy.

- A Nash equilibrium is not guaranteed to be unique in general; many games admit multiple Nash equilibria.



### Coordination game (协调博弈)

***Def:*** Players gain higher payoffs when they coordinate on compatible actions (payoffs need not be identical across players—for example, in the *Battle of the Sexes*, both players prefer to coordinate, yet each prefers a different coordinated outcome).

![image-coordination](/images/posts/image-coordination.png)

both powerpoint or both keynote are Nash equilibrium.

Coordination game has **multiple Nash equilibria**. 

***Def:*** A game consists of three things.

- A set of **players** that Indexed by $i$, where $i \in \{1,\dots,n\}$.
- Each player has set of options how to behave called **strategies** , let $S_i$ denote the set of strategies available to player $i$ and let $s_i \in S_i$ denote an arbitrary member of this set.
  - $(s_1,s_2,\dots,s_n)$ denotes a combination of strategies.
-  For each choice of strategies, each player receives a **payoff** from the game. Let $u_i(s_1,\dots,s_n)$ be the payoff to player $i$ if the players choose the strategies.

Thus, an $n$-player game is specified by the players' strategy spaces and utility functions $(u_1,\dots,u_n)$:

$$G=\{S_1,\dots,S_n;u_1,\dots,u_n\}$$

The dominant strategy is said to dominate all other strategies.
$$u_i(s_1,\dots,s_{i-1},s_i^{'},\dots,s_n)\geq u_i(s_1,\dots,s_{i-1},s^{''}_i,\dots,s_n)$$

The strategy profile $(s_1^*,\dots,s_n^*)$ is a **Nash equilibrium** if for every player $i$:

$$s_i^* \in \arg\max_{a \in S_i} u_i(s_1^*,\dots,s_{i-1}^*, a, s_{i+1}^*,\dots,s_n^*) = \arg\max_{a \in S_i} u_i(a, s_{-i}^*)$$



## Mixed strategies（混合策略）

***Example:*** **zero-sum** game in which has no equilibrium in the pure strategy space.

![image-mixed1](/images/posts/image-mixed1.png)

**KEY:** Choose a probability you will choose H instead of choosing H or T directly.

​	Therefore, payoff is an expected value.

Suppose player 1 evaluates pure strategies:

- Player 2 meanwhile chooses H with probability $q$ (and T with probability $1-q$).
- If player 1 chooses H, he gets a payoff of $-1$ with probability $q$ and $+1$ with probability $1-q$.
- If player 1 chooses T, he gets a payoff of $-1$ with probability $1-q$ and $+1$ with probability $q$.

Then, pick H: expect **1-2q**, pick T: expect **2q-1**.

***Def:*** Nash equilibrium for mixed strategies.

- A pair of strategies (now probability distributions) such that each is a best response to the other.
- Thm (Nash): Every **finite** game (finitely many players, each with finitely many pure strategies) has at least one mixed-strategy Nash equilibrium.

If **1-2q** $\neq$ **2q-1**, player 1 has a unique pure-strategy best response to player 2's strategy $q$, which cannot be part of a Nash equilibrium because player 2 would then have a profitable deviation.
So we must have **1-2q** $=$ **2q-1** in any Nash equilibrium, which gives $q=0.5$.

### Nash equilibrium

Let $S_i$ denote the set of all strategies for player $i$, let $\Sigma_i$ denote the set of probability measures over the pure strategy set $S_i$. Use $\sigma_i \in \Sigma_i$ to denote the mixed strategy of player $i$. Then use $\sigma\in\Sigma=\prod_{i\in I}\Sigma_i$ to denote a mixed strategy profile. Define $\sigma_{-i}\in\Sigma_{-i}=\prod_{j\neq i}\Sigma_j$ as the mixed strategy profile except player $i$.

Following expected utility theory, the payoff function is $u_i(\sigma)=\int_{S}u_i(s)d\sigma(s)$.


## Cournot Model of Oligopoly (Duopoly when $n=2$)

***Example:*** 

- $n$ ISPs offer their service (bandwidth) to customers (the classic **duopoly** corresponds to the special case $n=2$).

- The cost to ISP $i$ of producing $q_i \ge 0$ units of bandwidth is $C_i(q_i)$, where $C_i$ is an increasing function.
- The bandwidth is sold at a single price $P(Q)$ where $Q = \sum_{j=1}^n q_j$ is the total output and $P$ is a decreasing function unless it is already zero.
- If the output of each ISP $i$ is $q_i$, then the price is $P(q_1+\dots+q_n)$, so the revenue of ISP $i$ is $q_i P(q_1+\dots+q_n)$.
- Thus ISP $i$'s profit, equal to its revenue minus its cost, is
  $$F_i(q_1,\dots,q_n)=q_iP(q_1+\dots+q_n)-C_i(q_i)$$
- The ISP Game:
  - Players: the $n$ ISPs.
  - Actions: player $i$'s action is its own non-negative output $q_i \ge 0$ (while $(q_1,\dots,q_n)$ is the joint action profile of all players).
  - Utilities: ISPs' preferences are represented by their profits $F_1,\dots,F_n$.

***Solving for equilibrium:***

Every ISP $i$ seeks to maximize $F_i(q_i, q_{-i})$ over $q_i \ge 0$. Solving via the first-order condition $\frac{\partial F_i}{\partial q_i}=0$ requires verifying differentiability, an interior optimum ($q_i > 0$), and optimality (e.g., concavity / second-order conditions), since a corner solution $q_i = 0$ can also be optimal.

*Corner-solution counterexample:* Let $P(Q) = \max(1 - Q, 0)$ and $C_i(q_i) = 2q_i$ with all other firms producing $0$. This satisfies the monotonicity assumptions above, yet any positive output $q_i > 0$ yields a strict loss; the unique optimal output is $q_i^* = 0$, where the right derivative of profit at $0$ is $-1 < 0$.
