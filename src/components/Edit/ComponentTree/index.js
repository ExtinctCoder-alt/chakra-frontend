import * as React from 'react'
import { useEffect } from 'react'
import 'react-sortable-tree/style.css'
import { useSelector, useDispatch } from 'react-redux'
import SortableTree from 'react-sortable-tree'
import { Divider, Box, IconButton } from '@material-ui/core'
import AddSection from '../AddSection'
import {
  setActiveComponentId,
  setPageJson
} from '../../../../redux/actions/Edit'
import ConfirmModal from '../../Filemanager/ConfirmModal'
import useStyles from './ComponentTree.module.css'
import DeleteIcon from '../../../../public/assets/icons/delete.svg'
import { StyledTypographyDark } from '../../../../styles/typography.module.css'
import {
  getTitle,
  getTitleText,
  getChildren,
  getActiveKeyword,
  blacklistChildren,
  blacklistFirstChild
} from './utils'

import {
  getActive,
  getComponentJson,
  deleteComponent,
  getParent
} from '../ChakraComponents/utils'

import CustomTheme from './sortable-tree-theme'

const deleteBlacklist = [
  'FirstContainer',
  'SecondContainer',
  'Content',
  'TitleBox'
]

export default function ComponentTree(props) {
  const classes = useStyles()
  const editStore = useSelector(state => state.edit)
  const [data, setData] = React.useState([])
  const [isDelete, setIsDelete] = React.useState(false)
  const [nodeId, setNodeId] = React.useState()
  const [nodeLabel, setNodeLabel] = React.useState()
  const dispatch = useDispatch()

  const setComponentId = id => {
    dispatch(setActiveComponentId(id))
  }

  const onDelete = id => {
    if (isDelete === true) {
      const jsonCopy = { ...editStore.pageJson }
      deleteComponent(id, jsonCopy)
      dispatch(
        setPageJson(props.pageId, jsonCopy, res => {
          console.log(res)
        })
      )
    }
    setIsDelete(false)
  }

  const canDrag = ({ node }) => {
    const jsonCopy = { ...editStore.pageJson }
    const parentNode = getParent(node.id, jsonCopy)
    let parentLabel = null
    let parentChildrenLength = null
    if (parentNode !== null) {
      parentLabel = parentNode.label
      parentChildrenLength = parentNode.children.length
    }
    if (node.label === 'TitleBox') {
      return false
    }
    if (
      node.label === 'FullWidthContainer' &&
      node.children.length > 0 &&
      node.children[0].label === 'TitleBox'
    ) {
      return false
    }
    if (node.label === 'FirstContainer' || node.label === 'SecondContainer') {
      return false
    }
    if (node.label === 'Content') {
      return false
    }
    if (
      node.label === 'Item' &&
      (parentLabel === 'NormalAccordion' || parentLabel === 'ImageAccordion') &&
      parentChildrenLength <= 2
    ) {
      return false
    }
    if (
      node.label === 'Tab' &&
      parentLabel === 'TabContainer' &&
      parentChildrenLength <= 1
    ) {
      return false
    }
    if (
      node.label === 'DescriptionCard' &&
      parentLabel === 'DescriptionCardContainer' &&
      parentChildrenLength <= 1
    ) {
      return false
    }
    if (
      node.label === 'NumberedCard' &&
      parentLabel === 'NumberedCardContainer' &&
      parentChildrenLength <= 1
    ) {
      return false
    }
    if (
      node.label === 'Image' &&
      parentLabel === 'SpotlightCard' &&
      parentChildrenLength <= 1
    ) {
      return false
    }
    if (
      node.label === 'FluidImage' &&
      parentLabel === 'Carousel' &&
      parentChildrenLength <= 1
    ) {
      return false
    }
    if (
      node.label === 'ListItem' &&
      (parentLabel === 'NumberedList' || parentLabel === 'BulletedList') &&
      parentChildrenLength <= 1
    ) {
      return false
    }
    if (
      node.label === 'PublicationListItem' &&
      parentLabel === 'PublicationList' &&
      parentChildrenLength <= 1
    ) {
      return false
    }
    if (node.label === 'TypographyText' && parentLabel === 'Content') {
      return false
    }
    return true
  }

  const canDrop = ({ node, nextTreeIndex, prevParent, nextParent }) => {
    if (node.label === 'TitleBox') {
      return false
    }
    if (
      node.label === 'FullWidthContainer' &&
      node.children.length > 0 &&
      node.children[0].label === 'TitleBox'
    ) {
      return false
    }
    if (
      nextParent !== null &&
      nextParent.label === 'FullWidthContainer' &&
      ((nextParent.children.length > 0 &&
        nextParent.children[0].label === 'TitleBox') ||
        (nextParent.children.length > 1 &&
          nextParent.children[1].label === 'TitleBox'))
    ) {
      return false
    }
    if (
      nextParent !== null &&
      (nextParent.label === 'HalfWidthContainer' ||
        nextParent.label === 'SixtyFortyContainer' ||
        nextParent.label === 'FortySixtyContainer' ||
        nextParent.label === 'EightyTwentyContainer' ||
        nextParent.label === 'TwentyEightyContainer')
    ) {
      return false
    }
    if (
      prevParent !== null &&
      prevParent.label === 'FlexBox' &&
      nextParent !== null
    ) {
      return prevParent.id === nextParent.id
    }
    if (
      nextParent !== null &&
      nextParent.label === 'FlexBox' &&
      prevParent !== null &&
      nextParent.children.length > 1 //as when we drop into empty flexbox instantaneous length is 1
    ) {
      return prevParent.id === nextParent.id
    }
    if (nextParent === null) {
      if (prevParent === null && nextTreeIndex !== 0) {
        return true
      } else return false
    }
    const activeLabels = getActive(
      nextParent.label,
      getActiveKeyword(nextParent, editStore.pageJson)
    )
    if (
      nextParent.label === 'Item' &&
      (node.label === 'NumberedList' || node.label === 'BulletedList')
    ) {
      return nextParent.children.length === 1 //the only 1 child is TypographyText of the Item Label
    }
    if (node.label === 'DescriptionCard') {
      return nextParent.label === 'DescriptionCardContainer'
    }
    if (node.label === 'NumberedCard') {
      return nextParent.label === 'NumberedCardContainer'
    }
    if (node.label === 'Tab') {
      return nextParent.label === 'TabContainer'
    }
    if (node.label === 'Item') {
      return (
        nextParent.label === 'ImageAccordion' ||
        nextParent.label === 'NormalAccordion'
      )
    }
    if (
      nextParent.label === 'ImageAccordion' ||
      nextParent.label === 'NormalAccordion'
    ) {
      return node.label === 'Item'
    }
    if (activeLabels === null || activeLabels === undefined) {
      return false
    }
    if (node.label === 'TabContainer' && node.type === 'primary') {
      return activeLabels.includes('PrimaryTab')
    }
    if (node.label === 'TabContainer' && node.type === 'secondary') {
      return activeLabels.includes('SecondaryTab')
    }
    return activeLabels.includes(node.label)
  }

  const onMoveNode = ({ treeData }) => {
    const newBodyChildren = generateJsonBack([...treeData])
    const newJson = editStore.pageJson
    // First Insert the Menu child, and then the Header child at the start of array
    if (newJson.children[1].children[1].label === 'Menu') {
      newBodyChildren.unshift(newJson.children[1].children[1])
    }
    if (newJson.children[1].children[0].label === 'Header') {
      newBodyChildren.unshift(newJson.children[1].children[0])
    }
    newBodyChildren.push({ label: 'Footer', innerText: '' })
    newJson.children[1].children = newBodyChildren
    dispatch(
      setPageJson(props.pageId, newJson, status => {
        if (status !== 200) console.log(status)
      })
    )
  }

  const generateJsonBack = nodes => {
    nodes = nodes?.map(node => {
      const componentJson = getComponentJson(editStore.pageJson, node.id)
      const a = { ...componentJson }
      if (!blacklistChildren.includes(node.label)) {
        a.children = []
        if (blacklistFirstChild.includes(node.label)) {
          a.children.push(componentJson.children[0])
        }
        a.children.push(...generateJsonBack(node.children))
      }
      return a
    })
    return nodes
  }
  const refactorTree = nodes => {
    nodes = nodes?.map(node => {
      return {
        ...node,
        title: getTitle(node),
        titleText: getTitleText(node),
        children: refactorTree(getChildren(node))
      }
    })
    return nodes
  }
  const setExpanded = nodes => {
    let exp = false
    nodes = nodes?.map(node => {
      const a = { ...node }
      if (node.id === editStore.activeComponentId) {
        a.expanded = true
        exp = true
      } else {
        const values = setExpanded(node.children)
        a.children = values[0]
        const newExp = values[1]
        if (newExp) {
          a.expanded = true
        }
        exp = exp || newExp
      }
      return a
    })
    return [nodes, exp]
  }

  useEffect(() => {
    if (
      editStore.isLoaded === true &&
      Array.isArray(editStore.pageJson.children[1].children)
    ) {
      let tree = [...editStore.pageJson.children[1].children]
      tree = tree.slice(2, -1)
      tree = refactorTree(tree)
      if (editStore.activeComponentId > 0) {
        tree = setExpanded(tree)[0]
      }
      setData(tree)
    }
  }, [editStore.pageJson])

  const button = node => {
    const jsonCopy = { ...editStore.pageJson }
    const parentNode = getParent(node.id, jsonCopy)
    let parentLabel = null
    let parentChildrenLength = null
    if (parentNode !== null) {
      parentLabel = parentNode.label
      parentChildrenLength = parentNode.children.length
    }
    return [
      <>
        {!deleteBlacklist.includes(node.label) &&
          !(
            node.label === 'FullWidthContainer' &&
            node.children.length > 0 &&
            node.children[0].label === 'TitleBox'
          ) &&
          !(
            node.label === 'Item' &&
            (parentLabel === 'NormalAccordion' ||
              parentLabel === 'ImageAccordion') &&
            parentChildrenLength <= 2
          ) &&
          !(
            node.label === 'Tab' &&
            parentLabel === 'TabContainer' &&
            parentChildrenLength <= 1
          ) &&
          !(
            node.label === 'DescriptionCard' &&
            parentLabel === 'DescriptionCardContainer' &&
            parentChildrenLength <= 1
          ) &&
          !(
            node.label === 'NumberedCard' &&
            parentLabel === 'NumberedCardContainer' &&
            parentChildrenLength <= 1
          ) &&
          !(
            node.label === 'Image' &&
            parentLabel === 'SpotlightCard' &&
            parentChildrenLength <= 1
          ) &&
          !(
            node.label === 'FluidImage' &&
            parentLabel === 'Carousel' &&
            parentChildrenLength <= 1
          ) &&
          !(
            node.label === 'ListItem' &&
            (parentLabel === 'NumberedList' ||
              parentLabel === 'BulletedList') &&
            parentChildrenLength <= 1
          ) &&
          !(
            node.label === 'PublicationListItem' &&
            parentLabel === 'PublicationList' &&
            parentChildrenLength <= 1
          ) &&
          !(node.label === 'TypographyText' && parentLabel === 'Content') && (
            <IconButton
              key={node.id}
              size='small'
              aria-label={`Delete ${node.titleText || node.label}`}
              onClick={e => {
                e.stopPropagation()
                setNodeId(node.id)
                setNodeLabel(node.label)
                setIsDelete(true)
              }}
            >
              <DeleteIcon />
            </IconButton>
          )}
      </>
    ]
  }

  return (
    <div className={classes.box}>
      <Box height='92%'>
        <StyledTypographyDark className={classes.heading}>
          Page Index
        </StyledTypographyDark>
        <Divider variant='middle' style={{ marginBottom: '3%' }} />
        <div className={classes.treeBox}>
          <SortableTree
            theme={CustomTheme}
            treeData={[...data]}
            onChange={treeData => {
              setData([...treeData])
            }}
            generateNodeProps={({ node }) => ({
              onClick: () => {
                setComponentId(node.id)
              },
              buttons: button(node)
            })}
            className={classes.sortableTree}
            onMoveNode={onMoveNode}
            isVirtualized={false}
            getNodeKey={({ node }) => node.id}
            canDrop={canDrop}
            canDrag={canDrag}
          />
        </div>
      </Box>
      <AddSection pageId={props.pageId} />
      {isDelete && nodeId && (
        <ConfirmModal
          show={isDelete}
          handleClose={() => {
            setIsDelete(false)
          }}
          handleSubmit={() => onDelete(nodeId)}
          item={nodeLabel}
          itemList={''}
        />
      )}
    </div>
  )
}
