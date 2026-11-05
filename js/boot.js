/* Boot: start the BIOS, or deep-link straight in.
   ?boot=shutter | ?boot=b95         skip the BIOS and boot that OS
   ?project=<id>                     boot Build 95 and open that case study
   ?album=<id>                       boot Shutter OS and open Brightroom on that album */
(() => {
  const q = new URLSearchParams(location.search);
  const project = q.get('project'), album = q.get('album');
  const os = project ? 'b95' : album ? 'shutter' : q.get('boot');
  if (os === 'shutter' || os === 'b95') {
    $('#bios').style.display = 'none';
    startOS(os);
    if (project && projectById(project)) TIMERS.push(setTimeout(() => caseStudy(project, null), 2500));
    if (album) TIMERS.push(setTimeout(() => {
      const i = DATA.albums.findIndex(a => a.id === album);
      const b = i > -1 && document.querySelector(`#os .br-cols [data-a="${i}"]`); if (b) b.click();
    }, 2700));
  } else bios();
})();
