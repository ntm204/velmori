// Create readable labels for active team members.
export class Team {
  constructor(members = []) {
    this.members = members;
  }

  labels(minimumScore = 4.5) {
    const label = ({ name, score }) => {
      return `${name.trim()} · ${score.toFixed(1)}`;
    };

    return this.members
      .filter(member => member.active && member.score >= minimumScore)
      .map(label);
  }
}

const team = new Team([
  { name: 'Ada', active: true, score: 8.5 },
  { name: 'Linus', active: true, score: 9.2 }
]);

console.log(team.labels());
